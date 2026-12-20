package sshops

import (
	"fmt"
	"os"
	"os/exec"
	"path/filepath"
	"strings"

	"github.com/tupynambalucas-dev/foundation/extensions/gh-ssh/internal/vault"
)

// FormatComment builds the canonical structured SSH comment: "<name> | <target> | <scope>".
func FormatComment(connName, target, scope string) string {
	name := strings.TrimSpace(connName)
	t := strings.TrimSpace(target)
	s := strings.TrimSpace(scope)
	if t == "" && s == "" {
		return name
	}
	if t == "" {
		t = "none"
	}
	if s == "" {
		s = "general"
	}
	return fmt.Sprintf("%s | %s | %s", name, t, s)
}

// ParseTarget extracts host and port from a target string ("user@host[:port]").
func ParseTarget(rawTarget string) (host string, port string, err error) {
	target := strings.TrimSpace(rawTarget)
	if target == "" || target == "none" || target == "signing" {
		return "", "", fmt.Errorf("no remote SSH host target configured (target=%q)", target)
	}
	host = target
	port = "22"
	if idx := strings.LastIndex(target, ":"); idx > 0 {
		host = target[:idx]
		port = target[idx+1:]
	}
	return host, port, nil
}

// CreateKey generates a hardened Ed25519 SSH key pair inside vaultDir with
// a structured comment ("<name> | <target> | <scope>") for dynamic discovery.
func CreateKey(vaultDir, fileName, connName, target, scope, passphrase string) (string, error) {
	if err := os.MkdirAll(vaultDir, 0o700); err != nil {
		return "", err
	}
	cleanFile := strings.TrimSuffix(strings.TrimSpace(fileName), ".pub")
	if cleanFile == "" {
		return "", fmt.Errorf("file name cannot be empty")
	}
	privPath := filepath.Join(vaultDir, cleanFile)
	if _, err := os.Stat(privPath); err == nil {
		return "", fmt.Errorf("key already exists at %s", privPath)
	}

	comment := FormatComment(connName, target, scope)
	cmd := exec.Command("ssh-keygen", "-t", "ed25519", "-a", "100", "-C", comment, "-f", privPath, "-N", passphrase)
	cmd.Stdout = os.Stdout
	cmd.Stderr = os.Stderr
	if err := cmd.Run(); err != nil {
		return "", fmt.Errorf("ssh-keygen failed: %w", err)
	}
	return privPath + ".pub", nil
}

// ConnectAgent loads the private key into the active ssh-agent.
func ConnectAgent(k vault.KeyMetadata) error {
	if !k.HasPrivate {
		return fmt.Errorf("private key not found at %s", k.PrivatePath)
	}
	cmd := exec.Command("ssh-add", k.PrivatePath)
	cmd.Stdin = os.Stdin
	cmd.Stdout = os.Stdout
	cmd.Stderr = os.Stderr
	return cmd.Run()
}

// DisconnectAgent removes a specific key from the active ssh-agent.
func DisconnectAgent(k vault.KeyMetadata) error {
	cmd := exec.Command("ssh-add", "-d", k.PublicPath)
	cmd.Stdout = os.Stdout
	cmd.Stderr = os.Stderr
	return cmd.Run()
}

// DisconnectAll removes all identities from ssh-agent.
func DisconnectAll() error {
	cmd := exec.Command("ssh-add", "-D")
	cmd.Stdout = os.Stdout
	cmd.Stderr = os.Stderr
	return cmd.Run()
}

// OpenSession opens an interactive SSH session using the key's target ("user@host[:port]").
func OpenSession(k vault.KeyMetadata) error {
	if !k.HasPrivate {
		return fmt.Errorf("private key not found at %s", k.PrivatePath)
	}
	host, port, err := ParseTarget(k.Target)
	if err != nil {
		return fmt.Errorf("key '%s': %w", k.Name, err)
	}

	args := []string{"-i", k.PrivatePath, "-p", port, host}
	if strings.Contains(host, "github.com") {
		args = []string{"-T", "-i", k.PrivatePath, host}
	}

	cmd := exec.Command("ssh", args...)
	cmd.Stdin = os.Stdin
	cmd.Stdout = os.Stdout
	cmd.Stderr = os.Stderr
	return cmd.Run()
}

// RegisterGitHubKey uploads a public key to the authenticated personal GitHub account
// via `gh ssh-key add` as "authentication", "signing", or "both" (uploaded twice per GitHub docs).
func RegisterGitHubKey(k vault.KeyMetadata, keyType string) error {
	switch keyType {
	case "authentication", "signing":
		return uploadSingleGitHubKey(k, keyType)
	case "both":
		if err := uploadSingleGitHubKey(k, "authentication"); err != nil {
			return err
		}
		return uploadSingleGitHubKey(k, "signing")
	default:
		return fmt.Errorf("invalid key type %q (must be authentication, signing, or both)", keyType)
	}
}

func uploadSingleGitHubKey(k vault.KeyMetadata, keyType string) error {
	title := fmt.Sprintf("%s (%s)", k.Name, keyType)
	cmd := exec.Command("gh", "ssh-key", "add", k.PublicPath, "--title", title, "--type", keyType)
	cmd.Stdin = os.Stdin
	cmd.Stdout = os.Stdout
	cmd.Stderr = os.Stderr
	return cmd.Run()
}

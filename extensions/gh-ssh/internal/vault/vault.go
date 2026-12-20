package vault

import (
	"fmt"
	"os"
	"os/exec"
	"path/filepath"
	"sort"
	"strings"
)

// KeyMetadata represents a discovered SSH key pair inside the vault directory.
type KeyMetadata struct {
	Name        string // Human-friendly connection name extracted from comment or filename
	Target      string // Optional user@host[:port] or "signing"
	Scope       string // e.g., org, client, agent-mesh, personal
	Algorithm   string // e.g., ssh-ed25519
	Comment     string // Raw public key comment
	Fingerprint string // SHA256 fingerprint
	PublicPath  string
	PrivatePath string
	HasPrivate  bool
	InAgent     bool
}

// ResolveVaultDir locates the dynamic SSH vault directory using precedence:
// 1. GH_SSH_DIR environment variable
// 2. Nearest ancestor containing user/ssh (Mani org cascade)
// 3. Fallback to ~/.ssh
func ResolveVaultDir() string {
	if envDir := strings.TrimSpace(os.Getenv("GH_SSH_DIR")); envDir != "" {
		return envDir
	}

	if cwd, err := os.Getwd(); err == nil {
		dir := cwd
		for i := 0; i < 8; i++ {
			candidate := filepath.Join(dir, "user", "ssh")
			if info, statErr := os.Stat(candidate); statErr == nil && info.IsDir() {
				return candidate
			}
			parent := filepath.Dir(dir)
			if parent == dir {
				break
			}
			dir = parent
		}
	}

	if home, err := os.UserHomeDir(); err == nil {
		return filepath.Join(home, ".ssh")
	}
	return ".ssh"
}

// ParseComment parses structured SSH key comments in the format:
//   "<name> | <target> | <scope>"
// Falling back gracefully to plain comments or filename stem.
func ParseComment(rawComment string, fallbackName string) (name string, target string, scope string) {
	trimmed := strings.TrimSpace(rawComment)
	if trimmed == "" {
		return fallbackName, "", "general"
	}

	parts := strings.Split(trimmed, "|")
	if len(parts) >= 2 {
		name = strings.TrimSpace(parts[0])
		target = strings.TrimSpace(parts[1])
		scope = "general"
		if len(parts) >= 3 && strings.TrimSpace(parts[2]) != "" {
			scope = strings.TrimSpace(parts[2])
		}
		if name == "" {
			name = fallbackName
		}
		return name, target, scope
	}

	return trimmed, "", "general"
}

// ListAgentPublicKeys returns a set of base64 public key blobs currently loaded in ssh-agent.
func ListAgentPublicKeys() map[string]bool {
	loaded := make(map[string]bool)
	out, err := exec.Command("ssh-add", "-L").Output()
	if err != nil {
		return loaded
	}
	for _, line := range strings.Split(string(out), "\n") {
		fields := strings.Fields(line)
		if len(fields) >= 2 {
			loaded[fields[1]] = true
		}
	}
	return loaded
}

// DiscoverKeys scans vaultDir for *.pub files and enriches each with metadata,
// fingerprint, private key presence, and ssh-agent connection state.
func DiscoverKeys(vaultDir string) ([]KeyMetadata, error) {
	entries, err := os.ReadDir(vaultDir)
	if err != nil {
		return nil, fmt.Errorf("failed to read SSH vault directory %s: %w", vaultDir, err)
	}

	agentKeys := ListAgentPublicKeys()
	var keys []KeyMetadata

	for _, entry := range entries {
		if entry.IsDir() || !strings.HasSuffix(entry.Name(), ".pub") {
			continue
		}

		pubPath := filepath.Join(vaultDir, entry.Name())
		privPath := strings.TrimSuffix(pubPath, ".pub")
		rawBytes, readErr := os.ReadFile(pubPath)
		if readErr != nil {
			continue
		}

		line := strings.TrimSpace(string(rawBytes))
		fields := strings.Fields(line)
		if len(fields) < 2 {
			continue
		}

		algo := fields[0]
		keyBlob := fields[1]
		rawComment := ""
		if len(fields) >= 3 {
			rawComment = strings.Join(fields[2:], " ")
		}

		stem := strings.TrimSuffix(entry.Name(), ".pub")
		name, target, scope := ParseComment(rawComment, stem)

		_, privStatErr := os.Stat(privPath)
		fp := readFingerprint(pubPath)

		keys = append(keys, KeyMetadata{
			Name:        name,
			Target:      target,
			Scope:       scope,
			Algorithm:   algo,
			Comment:     rawComment,
			Fingerprint: fp,
			PublicPath:  pubPath,
			PrivatePath: privPath,
			HasPrivate:  privStatErr == nil,
			InAgent:     agentKeys[keyBlob],
		})
	}

	sort.Slice(keys, func(i, j int) bool {
		return strings.ToLower(keys[i].Name) < strings.ToLower(keys[j].Name)
	})

	return keys, nil
}

func readFingerprint(pubPath string) string {
	out, err := exec.Command("ssh-keygen", "-lf", pubPath).Output()
	if err != nil {
		return "unknown"
	}
	fields := strings.Fields(string(out))
	if len(fields) >= 2 {
		return fields[1]
	}
	return strings.TrimSpace(string(out))
}

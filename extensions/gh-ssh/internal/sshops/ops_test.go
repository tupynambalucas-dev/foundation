package sshops

import (
	"os"
	"path/filepath"
	"strings"
	"testing"

	"github.com/tupynambalucas-dev/foundation/extensions/gh-ssh/internal/vault"
)

func TestFormatComment(t *testing.T) {
	got := FormatComment("agent-mesh-signing", "signing", "agent-mesh")
	if got != "agent-mesh-signing | signing | agent-mesh" {
		t.Fatalf("unexpected comment: %q", got)
	}
	gotSimple := FormatComment("plain-key", "", "")
	if gotSimple != "plain-key" {
		t.Fatalf("unexpected simple comment: %q", gotSimple)
	}
}

func TestParseTarget(t *testing.T) {
	host, port, err := ParseTarget("root@203.0.113.10:2222")
	if err != nil || host != "root@203.0.113.10" || port != "2222" {
		t.Fatalf("unexpected target parse: host=%q port=%q err=%v", host, port, err)
	}

	host2, port2, err2 := ParseTarget("git@github.com")
	if err2 != nil || host2 != "git@github.com" || port2 != "22" {
		t.Fatalf("unexpected default port parse: host=%q port=%q err=%v", host2, port2, err2)
	}

	if _, _, err := ParseTarget("signing"); err == nil {
		t.Fatal("expected error for non-host target 'signing'")
	}
}

func TestCreateKeyAndPreventOverwrite(t *testing.T) {
	tmpDir := t.TempDir()
	pubPath, err := CreateKey(tmpDir, "test_agent_ed25519", "agent-test", "signing", "agent-mesh", "")
	if err != nil {
		t.Fatalf("CreateKey failed: %v", err)
	}
	if filepath.Dir(pubPath) != tmpDir {
		t.Fatalf("expected key in %s, got %s", tmpDir, pubPath)
	}
	raw, err := os.ReadFile(pubPath)
	if err != nil {
		t.Fatalf("failed reading generated pub key: %v", err)
	}
	if !strings.Contains(string(raw), "agent-test | signing | agent-mesh") {
		t.Fatalf("structured comment missing from pub key: %q", string(raw))
	}

	// Second call with same filename must fail to prevent accidental overwrite
	if _, err := CreateKey(tmpDir, "test_agent_ed25519", "agent-test", "signing", "agent-mesh", ""); err == nil {
		t.Fatal("expected overwrite protection error, got nil")
	}

	// Verify DiscoverKeys finds the newly created key in vault
	keys, err := vault.DiscoverKeys(tmpDir)
	if err != nil || len(keys) != 1 || keys[0].Name != "agent-test" || !keys[0].HasPrivate {
		t.Fatalf("unexpected discovered keys: %+v (err=%v)", keys, err)
	}
}

func TestRegisterGitHubKeyRejectsInvalidType(t *testing.T) {
	err := RegisterGitHubKey(vault.KeyMetadata{Name: "test", PublicPath: "dummy.pub"}, "invalid-type")
	if err == nil {
		t.Fatal("expected error for invalid GitHub key type")
	}
}

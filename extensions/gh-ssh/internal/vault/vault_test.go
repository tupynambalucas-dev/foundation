package vault

import (
	"os"
	"path/filepath"
	"testing"
)

func TestParseCommentStructured(t *testing.T) {
	name, target, scope := ParseComment("tupijara-vps | root@203.0.113.10:22 | client", "fallback")
	if name != "tupijara-vps" || target != "root@203.0.113.10:22" || scope != "client" {
		t.Fatalf("unexpected parse result: name=%q target=%q scope=%q", name, target, scope)
	}
}

func TestParseCommentPlainAndEmpty(t *testing.T) {
	name, target, scope := ParseComment("simple-comment", "fallback")
	if name != "simple-comment" || target != "" || scope != "general" {
		t.Fatalf("unexpected plain parse: name=%q target=%q scope=%q", name, target, scope)
	}

	name2, _, scope2 := ParseComment("", "my_key")
	if name2 != "my_key" || scope2 != "general" {
		t.Fatalf("unexpected empty parse: name=%q scope=%q", name2, scope2)
	}
}

func TestDiscoverKeysReadsPubMetadata(t *testing.T) {
	tmp := t.TempDir()
	pubContent := "ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIFBEpNG1LShZMRPy7JI5MfEF7J7zeaINtovGOmDKo4iV agent-mesh-signing | signing | agent-mesh\n"
	if err := os.WriteFile(filepath.Join(tmp, "agent-mesh_signing_ed25519.pub"), []byte(pubContent), 0o644); err != nil {
		t.Fatal(err)
	}

	keys, err := DiscoverKeys(tmp)
	if err != nil {
		t.Fatalf("DiscoverKeys failed: %v", err)
	}
	if len(keys) != 1 {
		t.Fatalf("expected 1 key, got %d", len(keys))
	}
	if keys[0].Name != "agent-mesh-signing" || keys[0].Scope != "agent-mesh" || keys[0].Target != "signing" {
		t.Fatalf("unexpected key metadata: %+v", keys[0])
	}
}

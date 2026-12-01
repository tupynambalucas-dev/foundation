package mesh

import (
	"os"
	"path/filepath"
	"testing"

	"github.com/tupynambalucas-dev/foundation/extensions/gh-tl/internal/contracts"
)

func TestResolvePresetPlugins(t *testing.T) {
	op := NewOperator()

	all, err := op.ResolvePresetPlugins("all")
	if err != nil {
		t.Fatalf("unexpected error resolving 'all': %v", err)
	}
	if len(all) != 15 {
		t.Fatalf("expected 15 plugins for preset-all, got %d", len(all))
	}

	combo, err := op.ResolvePresetPlugins("core,cloud")
	if err != nil {
		t.Fatalf("unexpected error resolving 'core,cloud': %v", err)
	}
	if len(combo) != 5 {
		t.Fatalf("expected 5 plugins for core+cloud, got %d (%v)", len(combo), combo)
	}

	if _, err := op.ResolvePresetPlugins("nonexistent"); err == nil {
		t.Fatalf("expected error for unknown preset")
	}
}

func TestLockfileRoundTripAndPhysicalStaging(t *testing.T) {
	op := NewOperator()
	tmp := t.TempDir()

	lockPath := filepath.Join(tmp, ".agent-mesh.json")
	lock := &contracts.MeshLockfile{
		SchemaVersion: "1.0.0",
		Preset:        "preset-core",
		Targets:       []string{"antigravity", "claude"},
		Plugins: map[string]contracts.MeshPluginPin{
			"atelier": {Version: "1.1.0", Enabled: true},
		},
	}

	if err := op.WriteLockfile(lockPath, lock); err != nil {
		t.Fatalf("WriteLockfile failed: %v", err)
	}
	readBack, err := op.ReadLockfile(lockPath)
	if err != nil {
		t.Fatalf("ReadLockfile failed: %v", err)
	}
	if readBack.Preset != "preset-core" || len(readBack.Plugins) != 1 {
		t.Fatalf("unexpected lockfile roundtrip: %+v", readBack)
	}

	// Test atomic physical staging without symlinks
	src := filepath.Join(tmp, "src-plugin")
	dst := filepath.Join(tmp, "dst-plugin")
	if err := os.MkdirAll(filepath.Join(src, "skills", "demo"), 0o755); err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(filepath.Join(src, "skills", "demo", "SKILL.md"), []byte("# demo\n"), 0o644); err != nil {
		t.Fatal(err)
	}
	if err := StagePhysicalCopy(src, dst); err != nil {
		t.Fatalf("StagePhysicalCopy failed: %v", err)
	}
	info, err := os.Lstat(dst)
	if err != nil {
		t.Fatalf("expected staged destination: %v", err)
	}
	if info.Mode()&os.ModeSymlink != 0 {
		t.Fatalf("staged plugin must be a physical directory, not a symlink")
	}
}

package mesh

import (
	"bytes"
	"encoding/json"
	"testing"

	"github.com/tupynambalucas-dev/foundation/extensions/gh-tl/internal/contracts"
)

type mockMeshOperator struct {
	written *contracts.MeshLockfile
}

func (m *mockMeshOperator) ListPresets() []contracts.MeshPresetDef {
	return []contracts.MeshPresetDef{
		{Name: "preset-core", Description: "Core pack", DefaultEnabled: true, Plugins: []string{"atelier", "secrets"}},
		{Name: "preset-all", Description: "All packs", DefaultEnabled: false, Plugins: []string{"atelier", "secrets", "cloudflare"}},
	}
}

func (m *mockMeshOperator) ResolvePresetPlugins(expr string) ([]string, error) {
	if expr == "all" {
		return []string{"atelier", "cloudflare", "secrets"}, nil
	}
	return []string{"atelier", "secrets"}, nil
}

func (m *mockMeshOperator) ReadLockfile(path string) (*contracts.MeshLockfile, error) {
	if m.written != nil {
		return m.written, nil
	}
	return &contracts.MeshLockfile{
		SchemaVersion: "1.0.0",
		Preset:        "core",
		Targets:       []string{"antigravity", "claude"},
		Plugins:       map[string]contracts.MeshPluginPin{"atelier": {Version: "1.1.0", Enabled: true}},
	}, nil
}

func (m *mockMeshOperator) WriteLockfile(path string, lock *contracts.MeshLockfile) error {
	m.written = lock
	return nil
}

func (m *mockMeshOperator) SyncHarness(lock *contracts.MeshLockfile, scope, sourceDir string, dryRun bool) ([]string, error) {
	return []string{"staged atelier"}, nil
}

func (m *mockMeshOperator) PruneOrphans(lock *contracts.MeshLockfile, scope string, dryRun bool) ([]string, error) {
	return []string{"legacy-plugin"}, nil
}

func (m *mockMeshOperator) RunDoctor(lockfilePath string) []contracts.MeshDoctorCheck {
	return []contracts.MeshDoctorCheck{{Name: "cli:gh", Status: "PASS", Detail: "ok"}}
}

func TestMeshCommandsJSON(t *testing.T) {
	mock := &mockMeshOperator{}
	cmd := NewMeshCmd(mock)

	var buf bytes.Buffer
	cmd.SetOut(&buf)
	cmd.SetArgs([]string{"init", "--preset", "all", "--json"})
	if err := cmd.Execute(); err != nil {
		t.Fatalf("mesh init --json failed: %v", err)
	}
	var lock contracts.MeshLockfile
	if err := json.Unmarshal(buf.Bytes(), &lock); err != nil {
		t.Fatalf("invalid JSON from mesh init: %v", err)
	}
	if len(lock.Plugins) != 3 {
		t.Fatalf("expected 3 plugins in mock lockfile, got %d", len(lock.Plugins))
	}

	buf.Reset()
	cmd.SetArgs([]string{"doctor", "--json"})
	if err := cmd.Execute(); err != nil {
		t.Fatalf("mesh doctor --json failed: %v", err)
	}
	var checks []contracts.MeshDoctorCheck
	if err := json.Unmarshal(buf.Bytes(), &checks); err != nil {
		t.Fatalf("invalid JSON from mesh doctor: %v", err)
	}
	if len(checks) != 1 || checks[0].Status != "PASS" {
		t.Fatalf("unexpected doctor output: %+v", checks)
	}
}

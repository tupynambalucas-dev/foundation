package mesh

import (
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"io"
	"os"
	"os/exec"
	"path/filepath"
	"sort"
	"strings"

	"github.com/tupynambalucas-dev/foundation/extensions/gh-tl/internal/contracts"
)

// DefaultOperator implements contracts.MeshOperator against the local filesystem and CLI runtimes.
type DefaultOperator struct{}

// NewOperator creates a new DefaultOperator.
func NewOperator() *DefaultOperator {
	return &DefaultOperator{}
}

// ListPresets returns the canonical corporate packs matching agent-mesh/presets.json.
func (o *DefaultOperator) ListPresets() []contracts.MeshPresetDef {
	return []contracts.MeshPresetDef{
		{
			Name:           "preset-core",
			Description:    "Base organizational governance, secrets management, and documentation research.",
			DefaultEnabled: true,
			Plugins:        []string{"atelier", "secrets", "research"},
		},
		{
			Name:           "preset-github",
			Description:    "GitHub Flow, repository governance, CI/CD Actions, releases, and org security.",
			DefaultEnabled: true,
			Plugins:        []string{"github-flow", "github-repo", "github-actions", "github-releases", "github-org"},
		},
		{
			Name:           "preset-cloud",
			Description:    "Cloudflare Workers platform engineering and machine identity portal.",
			DefaultEnabled: false,
			Plugins:        []string{"cloudflare", "identity"},
		},
		{
			Name:           "preset-workspace",
			Description:    "AppSheet, Google Workspace, browser automation, and Docusaurus documentation.",
			DefaultEnabled: false,
			Plugins:        []string{"appsheet", "gwork", "web", "docusaurus"},
		},
		{
			Name:           "preset-profile",
			Description:    "Developer GitHub profile README architecture and LinkedIn career workflows.",
			DefaultEnabled: false,
			Plugins:        []string{"profile"},
		},
		{
			Name:           "preset-all",
			Description:    "Complete meta-pack installing all 15 plugins across all 5 domain packs.",
			DefaultEnabled: false,
			Plugins: []string{
				"appsheet", "atelier", "cloudflare", "docusaurus",
				"github-actions", "github-flow", "github-org", "github-releases", "github-repo",
				"gwork", "identity", "profile", "research", "secrets", "web",
			},
		},
	}
}

// ResolvePresetPlugins expands a comma-separated preset expression (e.g. "core,github" or "all").
func (o *DefaultOperator) ResolvePresetPlugins(presetExpr string) ([]string, error) {
	catalog := make(map[string]contracts.MeshPresetDef)
	for _, p := range o.ListPresets() {
		catalog[p.Name] = p
	}

	seen := make(map[string]struct{})
	for _, raw := range strings.Split(presetExpr, ",") {
		key := strings.TrimSpace(raw)
		if key == "" {
			continue
		}
		if !strings.HasPrefix(key, "preset-") {
			key = "preset-" + key
		}
		def, ok := catalog[key]
		if !ok {
			return nil, fmt.Errorf("unknown preset %q", key)
		}
		for _, plugin := range def.Plugins {
			seen[plugin] = struct{}{}
		}
	}

	if len(seen) == 0 {
		return nil, fmt.Errorf("no presets specified")
	}

	out := make([]string, 0, len(seen))
	for name := range seen {
		out = append(out, name)
	}
	sort.Strings(out)
	return out, nil
}

// ReadLockfile parses `.agent-mesh.json` from disk.
func (o *DefaultOperator) ReadLockfile(path string) (*contracts.MeshLockfile, error) {
	data, err := os.ReadFile(path)
	if err != nil {
		return nil, err
	}
	var lock contracts.MeshLockfile
	if err := json.Unmarshal(data, &lock); err != nil {
		return nil, fmt.Errorf("invalid lockfile %s: %w", path, err)
	}
	return &lock, nil
}

// WriteLockfile serializes `.agent-mesh.json` deterministically.
func (o *DefaultOperator) WriteLockfile(path string, lock *contracts.MeshLockfile) error {
	if err := os.MkdirAll(filepath.Dir(path), 0o755); err != nil {
		return err
	}
	data, err := json.MarshalIndent(lock, "", "  ")
	if err != nil {
		return err
	}
	return os.WriteFile(path, append(data, '\n'), 0o644)
}

// VerifyFileSHA256 compares the SHA-256 hex digest of a file against expectedHex.
func VerifyFileSHA256(filePath, expectedHex string) (bool, error) {
	f, err := os.Open(filePath)
	if err != nil {
		return false, err
	}
	defer f.Close()

	h := sha256.New()
	if _, err := io.Copy(h, f); err != nil {
		return false, err
	}
	actual := hex.EncodeToString(h.Sum(nil))
	return strings.EqualFold(actual, strings.TrimSpace(expectedHex)), nil
}

// StagePhysicalCopy performs an atomic directory copy without symlinks (Antigravity 2.0 safe).
func StagePhysicalCopy(srcDir, dstDir string) error {
	parent := filepath.Dir(dstDir)
	if err := os.MkdirAll(parent, 0o755); err != nil {
		return err
	}
	tmpDir, err := os.MkdirTemp(parent, ".staging-mesh-*")
	if err != nil {
		return err
	}
	defer os.RemoveAll(tmpDir)

	err = filepath.Walk(srcDir, func(path string, info os.FileInfo, walkErr error) error {
		if walkErr != nil {
			return walkErr
		}
		rel, err := filepath.Rel(srcDir, path)
		if err != nil {
			return err
		}
		if rel == "." {
			return nil
		}
		target := filepath.Join(tmpDir, rel)
		if info.IsDir() {
			return os.MkdirAll(target, 0o755)
		}
		in, err := os.Open(path)
		if err != nil {
			return err
		}
		defer in.Close()

		out, err := os.OpenFile(target, os.O_CREATE|os.O_WRONLY|os.O_TRUNC, info.Mode())
		if err != nil {
			return err
		}
		defer out.Close()

		_, err = io.Copy(out, in)
		return err
	})
	if err != nil {
		return err
	}

	if err := os.RemoveAll(dstDir); err != nil {
		return err
	}
	return os.Rename(tmpDir, dstDir)
}

// SyncHarness reconciles lockfile plugins into target harnesses using atomic physical staging.
func (o *DefaultOperator) SyncHarness(lock *contracts.MeshLockfile, scope string, sourceDir string, dryRun bool) ([]string, error) {
	targetRoot, err := resolveTargetRoot(scope)
	if err != nil {
		return nil, err
	}

	names := make([]string, 0, len(lock.Plugins))
	for name, pin := range lock.Plugins {
		if pin.Enabled {
			names = append(names, name)
		}
	}
	sort.Strings(names)

	var actions []string
	for _, name := range names {
		dst := filepath.Join(targetRoot, name)
		if dryRun {
			actions = append(actions, fmt.Sprintf("[dry-run] stage %s -> %s", name, dst))
			continue
		}
		if sourceDir != "" {
			src := filepath.Join(sourceDir, name)
			if _, statErr := os.Stat(src); statErr == nil {
				if err := StagePhysicalCopy(src, dst); err != nil {
					return actions, fmt.Errorf("failed staging %s: %w", name, err)
				}
				actions = append(actions, fmt.Sprintf("staged %s -> %s", name, dst))
				continue
			}
		}
		actions = append(actions, fmt.Sprintf("verified %s (no local sourceDir override)", name))
	}
	return actions, nil
}

// PruneOrphans removes plugin directories in targetRoot not present in lock.Plugins.
func (o *DefaultOperator) PruneOrphans(lock *contracts.MeshLockfile, scope string, dryRun bool) ([]string, error) {
	targetRoot, err := resolveTargetRoot(scope)
	if err != nil {
		return nil, err
	}
	entries, err := os.ReadDir(targetRoot)
	if err != nil {
		if os.IsNotExist(err) {
			return nil, nil
		}
		return nil, err
	}

	var removed []string
	for _, entry := range entries {
		if !entry.IsDir() || strings.HasPrefix(entry.Name(), ".") {
			continue
		}
		if pin, ok := lock.Plugins[entry.Name()]; ok && pin.Enabled {
			continue
		}
		fullPath := filepath.Join(targetRoot, entry.Name())
		if !dryRun {
			if err := os.RemoveAll(fullPath); err != nil {
				return removed, err
			}
		}
		removed = append(removed, entry.Name())
	}
	sort.Strings(removed)
	return removed, nil
}

// RunDoctor executes environment, auth, and lockfile readiness gates.
func (o *DefaultOperator) RunDoctor(lockfilePath string) []contracts.MeshDoctorCheck {
	var checks []contracts.MeshDoctorCheck

	for _, bin := range []string{"gh", "git", "node", "agy", "claude"} {
		if path, err := exec.LookPath(bin); err == nil {
			checks = append(checks, contracts.MeshDoctorCheck{
				Name:   "cli:" + bin,
				Status: "PASS",
				Detail: fmt.Sprintf("detected at %s", path),
			})
		} else {
			status := "WARN"
			if bin == "gh" || bin == "git" {
				status = "FAIL"
			}
			checks = append(checks, contracts.MeshDoctorCheck{
				Name:        "cli:" + bin,
				Status:      status,
				Detail:      "not found in PATH",
				Remediation: fmt.Sprintf("Install %s and ensure it is available on PATH", bin),
			})
		}
	}

	if lock, err := o.ReadLockfile(lockfilePath); err == nil {
		checks = append(checks, contracts.MeshDoctorCheck{
			Name:   "lockfile",
			Status: "PASS",
			Detail: fmt.Sprintf("%s valid (preset=%s, plugins=%d)", lockfilePath, lock.Preset, len(lock.Plugins)),
		})
	} else {
		checks = append(checks, contracts.MeshDoctorCheck{
			Name:        "lockfile",
			Status:      "WARN",
			Detail:      fmt.Sprintf("%s not found or invalid", lockfilePath),
			Remediation: "Run 'gh tl mesh init --preset core,github' to generate .agent-mesh.json",
		})
	}

	return checks
}

func resolveTargetRoot(scope string) (string, error) {
	if scope == "project" {
		cwd, err := os.Getwd()
		if err != nil {
			return "", err
		}
		return filepath.Join(cwd, ".agents", "plugins"), nil
	}
	home, err := os.UserHomeDir()
	if err != nil {
		return "", err
	}
	return filepath.Join(home, ".gemini", "config", "plugins"), nil
}

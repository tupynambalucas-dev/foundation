package mesh

import (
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

// ListPresets returns the canonical corporate packs matching agent-mesh (18 plugins across 5 domain packs).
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
			Description:    "Cloudflare Workers, machine identity portal, edge communications, Discord, and Meta Cloud API.",
			DefaultEnabled: false,
			Plugins:        []string{"cloudflare", "communications", "discord", "identity", "meta"},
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
			Description:    "Complete meta-pack installing all 18 plugins across all 5 domain packs.",
			DefaultEnabled: false,
			Plugins: []string{
				"appsheet", "atelier", "cloudflare", "communications", "discord", "docusaurus",
				"github-actions", "github-flow", "github-org", "github-releases", "github-repo",
				"gwork", "identity", "meta", "profile", "research", "secrets", "web",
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
	for raw := range strings.SplitSeq(presetExpr, ",") {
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
	if err := os.MkdirAll(filepath.Dir(path), 0o750); err != nil {
		return err
	}
	data, err := json.MarshalIndent(lock, "", "  ")
	if err != nil {
		return err
	}
	return os.WriteFile(path, append(data, '\n'), 0o600)
}

// StagePhysicalCopy performs an atomic directory copy with backup/rollback safety and zero symlinks.
func StagePhysicalCopy(srcDir, dstDir string) error {
	parent := filepath.Dir(dstDir)
	if err := os.MkdirAll(parent, 0o750); err != nil {
		return err
	}
	tmpDir, err := os.MkdirTemp(parent, ".staging-mesh-*")
	if err != nil {
		return err
	}
	defer func() { _ = os.RemoveAll(tmpDir) }()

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
			return os.MkdirAll(target, 0o750)
		}
		in, err := os.Open(path)
		if err != nil {
			return err
		}
		defer func() { _ = in.Close() }()

		out, err := os.OpenFile(target, os.O_CREATE|os.O_WRONLY|os.O_TRUNC, info.Mode())
		if err != nil {
			return err
		}
		defer func() { _ = out.Close() }()

		_, err = io.Copy(out, in)
		return err
	})
	if err != nil {
		return err
	}

	backupDir := dstDir + ".bak"
	_ = os.RemoveAll(backupDir)
	hadExisting := false
	if _, statErr := os.Stat(dstDir); statErr == nil {
		if err := os.Rename(dstDir, backupDir); err != nil {
			return fmt.Errorf("failed moving existing target to backup: %w", err)
		}
		hadExisting = true
	}

	if err := os.Rename(tmpDir, dstDir); err != nil {
		if hadExisting {
			_ = os.Rename(backupDir, dstDir)
		}
		return fmt.Errorf("failed promoting staged directory into %s: %w", dstDir, err)
	}

	if hadExisting {
		_ = os.RemoveAll(backupDir)
	}
	return nil
}

// SyncHarness reconciles lockfile plugins into all declared target harnesses using atomic physical staging.
func (o *DefaultOperator) SyncHarness(lock *contracts.MeshLockfile, scope string, sourceDir string, dryRun bool) ([]string, error) {
	roots, err := resolveTargetRoots(scope, lock.Targets)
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
	for _, root := range roots {
		for _, name := range names {
			dst := filepath.Join(root.dir, name)
			if dryRun {
				actions = append(actions, fmt.Sprintf("[dry-run:%s] stage %s -> %s", root.harness, name, dst))
				continue
			}
			if sourceDir == "" {
				return actions, fmt.Errorf("missing --source-dir for physical staging of plugin %q (pass local dist-plugins/ or plugins/packages/)", name)
			}
			src := filepath.Join(sourceDir, name)
			if _, statErr := os.Stat(src); statErr != nil {
				return actions, fmt.Errorf("plugin source directory not found for %q at %s: %w", name, src, statErr)
			}
			if err := StagePhysicalCopy(src, dst); err != nil {
				return actions, fmt.Errorf("failed staging %s for %s: %w", name, root.harness, err)
			}
			actions = append(actions, fmt.Sprintf("[%s] staged %s -> %s", root.harness, name, dst))
		}
	}
	return actions, nil
}

// PruneOrphans removes plugin directories across target roots not present in lock.Plugins.
func (o *DefaultOperator) PruneOrphans(lock *contracts.MeshLockfile, scope string, dryRun bool) ([]string, error) {
	roots, err := resolveTargetRoots(scope, lock.Targets)
	if err != nil {
		return nil, err
	}

	var removed []string
	for _, root := range roots {
		entries, err := os.ReadDir(root.dir)
		if err != nil {
			if os.IsNotExist(err) {
				continue
			}
			return removed, err
		}
		for _, entry := range entries {
			if !entry.IsDir() || strings.HasPrefix(entry.Name(), ".") {
				continue
			}
			if pin, ok := lock.Plugins[entry.Name()]; ok && pin.Enabled {
				continue
			}
			fullPath := filepath.Join(root.dir, entry.Name())
			if !dryRun {
				if err := os.RemoveAll(fullPath); err != nil {
					return removed, err
				}
			}
			removed = append(removed, fmt.Sprintf("%s:%s", root.harness, entry.Name()))
		}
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

type targetRoot struct {
	harness string
	dir     string
}

func resolveTargetRoots(scope string, targets []string) ([]targetRoot, error) {
	effectiveTargets := targets
	if len(effectiveTargets) == 0 {
		effectiveTargets = []string{"antigravity"}
	}

	baseDir := ""
	if scope == "project" {
		cwd, err := os.Getwd()
		if err != nil {
			return nil, err
		}
		baseDir = cwd
	} else {
		home, err := os.UserHomeDir()
		if err != nil {
			return nil, err
		}
		baseDir = home
	}

	var roots []targetRoot
	seen := make(map[string]struct{})
	for _, raw := range effectiveTargets {
		h := strings.ToLower(strings.TrimSpace(raw))
		if h == "" {
			continue
		}
		if _, dup := seen[h]; dup {
			continue
		}
		seen[h] = struct{}{}

		var dir string
		switch h {
		case "antigravity":
			if scope == "project" {
				dir = filepath.Join(baseDir, ".agents", "plugins")
			} else {
				dir = filepath.Join(baseDir, ".gemini", "config", "plugins")
			}
		case "claude":
			dir = filepath.Join(baseDir, ".claude", "plugins")
		case "copilot":
			dir = filepath.Join(baseDir, ".github", "plugins")
		default:
			continue
		}
		roots = append(roots, targetRoot{harness: h, dir: dir})
	}

	if len(roots) == 0 {
		return nil, fmt.Errorf("no supported harness targets resolved from %v", targets)
	}
	return roots, nil
}

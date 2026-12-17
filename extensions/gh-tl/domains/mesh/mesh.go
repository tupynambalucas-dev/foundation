package mesh

import (
	"encoding/json"
	"fmt"
	"strings"

	"github.com/spf13/cobra"
	"github.com/tupynambalucas-dev/foundation/extensions/gh-tl/internal/contracts"
	internalmesh "github.com/tupynambalucas-dev/foundation/extensions/gh-tl/internal/mesh"
	"github.com/tupynambalucas-dev/foundation/extensions/gh-tl/internal/ui"
)

// NewMeshCmd constructs the 'mesh' command tree with an injected or default MeshOperator.
func NewMeshCmd(op ...contracts.MeshOperator) *cobra.Command {
	var operator contracts.MeshOperator
	if len(op) > 0 && op[0] != nil {
		operator = op[0]
	} else {
		operator = internalmesh.NewOperator()
	}

	cmd := &cobra.Command{
		Use:   "mesh",
		Short: "Provision, synchronize, and audit tupynambalucas-dev AI Agent Mesh plugins and packs",
		Long: `Manages multi-harness AI Agent Mesh plugin packs (preset-core, preset-github,
preset-cloud, preset-workspace, preset-profile, preset-all) across Google Antigravity,
Claude Code, and Agent Plugins 1.0.0 using atomic physical staging and deterministic lockfiles.`,
	}

	cmd.AddCommand(newInitCmd(operator))
	cmd.AddCommand(newSyncCmd(operator))
	cmd.AddCommand(newPresetCmd(operator))
	cmd.AddCommand(newDoctorCmd(operator))
	cmd.AddCommand(newPruneCmd(operator))

	return cmd
}

func newInitCmd(op contracts.MeshOperator) *cobra.Command {
	var flagPreset string
	var flagTarget string
	var flagLockfile string
	var flagJSON bool

	cmd := &cobra.Command{
		Use:   "init",
		Short: "Initialize or update .agent-mesh.json with corporate plugin packs",
		RunE: func(cmd *cobra.Command, args []string) error {
			plugins, err := op.ResolvePresetPlugins(flagPreset)
			if err != nil {
				return err
			}
			pins := make(map[string]contracts.MeshPluginPin, len(plugins))
			for _, name := range plugins {
				pins[name] = contracts.MeshPluginPin{Version: "latest", Enabled: true}
			}
			targets := parseTargets(flagTarget)
			lock := &contracts.MeshLockfile{
				SchemaVersion: "1.0.0",
				Preset:        flagPreset,
				Targets:       targets,
				Plugins:       pins,
			}
			if err := op.WriteLockfile(flagLockfile, lock); err != nil {
				return err
			}
			if flagJSON {
				return printJSON(cmd, lock)
			}
			ui.PrintHeader("Agent Mesh Workspace Initialized")
			ui.PrintPass(fmt.Sprintf("Lockfile written: %s (preset=%s, plugins=%d)", flagLockfile, flagPreset, len(plugins)))
			return nil
		},
	}

	cmd.Flags().StringVar(&flagPreset, "preset", "core,github", "Comma-separated packs (core, github, cloud, workspace, profile, all)")
	cmd.Flags().StringVar(&flagTarget, "target", "all", "Target harnesses (all, claude, antigravity, copilot)")
	cmd.Flags().StringVar(&flagLockfile, "lockfile", ".agent-mesh.json", "Path to lockfile")
	cmd.Flags().BoolVar(&flagJSON, "json", false, "Emit machine-readable JSON output")
	return cmd
}

func newSyncCmd(op contracts.MeshOperator) *cobra.Command {
	var flagScope string
	var flagLockfile string
	var flagSourceDir string
	var flagDryRun bool
	var flagJSON bool

	cmd := &cobra.Command{
		Use:   "sync",
		Short: "Reconcile multi-harness plugins from .agent-mesh.json using atomic physical staging",
		RunE: func(cmd *cobra.Command, args []string) error {
			lock, err := op.ReadLockfile(flagLockfile)
			if err != nil {
				return err
			}
			actions, err := op.SyncHarness(lock, flagScope, flagSourceDir, flagDryRun)
			if err != nil {
				return err
			}
			if flagJSON {
				return printJSON(cmd, map[string]any{"scope": flagScope, "dryRun": flagDryRun, "actions": actions})
			}
			ui.PrintHeader("Agent Mesh Multi-Harness Sync")
			for _, act := range actions {
				ui.PrintPass(act)
			}
			return nil
		},
	}

	cmd.Flags().StringVar(&flagScope, "scope", "user", "Install scope (user or project)")
	cmd.Flags().StringVar(&flagLockfile, "lockfile", ".agent-mesh.json", "Path to lockfile")
	cmd.Flags().StringVar(&flagSourceDir, "source-dir", "", "Optional local dist-plugins/ or plugins/packages/ directory")
	cmd.Flags().BoolVar(&flagDryRun, "dry-run", false, "Preview sync actions without writing to disk")
	cmd.Flags().BoolVar(&flagJSON, "json", false, "Emit machine-readable JSON output")
	return cmd
}

func newPresetCmd(op contracts.MeshOperator) *cobra.Command {
	presetCmd := &cobra.Command{
		Use:   "preset",
		Short: "List or apply corporate Agent Mesh plugin packs",
	}

	var flagJSON bool
	listCmd := &cobra.Command{
		Use:   "list",
		Short: "List all canonical corporate packs (core, github, cloud, workspace, profile, all)",
		RunE: func(cmd *cobra.Command, args []string) error {
			presets := op.ListPresets()
			if flagJSON {
				return printJSON(cmd, presets)
			}
			ui.PrintHeader("Agent Mesh Corporate Packs")
			for _, p := range presets {
				ui.PrintInfo(fmt.Sprintf("%s (%d plugins): %s", p.Name, len(p.Plugins), p.Description))
			}
			return nil
		},
	}
	listCmd.Flags().BoolVar(&flagJSON, "json", false, "Emit machine-readable JSON output")

	var applyLockfile string
	applyCmd := &cobra.Command{
		Use:   "apply <preset>",
		Short: "Apply one or more packs to .agent-mesh.json",
		Args:  cobra.ExactArgs(1),
		RunE: func(cmd *cobra.Command, args []string) error {
			plugins, err := op.ResolvePresetPlugins(args[0])
			if err != nil {
				return err
			}
			pins := make(map[string]contracts.MeshPluginPin, len(plugins))
			for _, name := range plugins {
				pins[name] = contracts.MeshPluginPin{Version: "latest", Enabled: true}
			}
			lock := &contracts.MeshLockfile{
				SchemaVersion: "1.0.0",
				Preset:        args[0],
				Targets:       []string{"antigravity", "claude", "copilot"},
				Plugins:       pins,
			}
			if err := op.WriteLockfile(applyLockfile, lock); err != nil {
				return err
			}
			ui.PrintPass(fmt.Sprintf("Applied pack %q (%d plugins) to %s", args[0], len(plugins), applyLockfile))
			return nil
		},
	}
	applyCmd.Flags().StringVar(&applyLockfile, "lockfile", ".agent-mesh.json", "Path to lockfile")

	presetCmd.AddCommand(listCmd, applyCmd)
	return presetCmd
}

func newDoctorCmd(op contracts.MeshInspector) *cobra.Command {
	var flagLockfile string
	var flagJSON bool

	cmd := &cobra.Command{
		Use:   "doctor",
		Short: "Audit CLI readiness, lockfile integrity, and multi-harness configuration",
		RunE: func(cmd *cobra.Command, args []string) error {
			checks := op.RunDoctor(flagLockfile)
			if flagJSON {
				return printJSON(cmd, checks)
			}
			ui.PrintHeader("Agent Mesh Doctor")
			failed := 0
			for _, c := range checks {
				switch c.Status {
				case "PASS":
					ui.PrintPass(fmt.Sprintf("%s: %s", c.Name, c.Detail))
				case "WARN":
					ui.PrintWarn(fmt.Sprintf("%s: %s", c.Name, c.Detail))
				default:
					failed++
					ui.PrintFail(fmt.Sprintf("%s: %s", c.Name, c.Detail))
				}
				if c.Remediation != "" {
					ui.PrintRemediation(c.Remediation)
				}
			}
			if failed > 0 {
				return fmt.Errorf("agent-mesh doctor reported %d failed check(s)", failed)
			}
			return nil
		},
	}

	cmd.Flags().StringVar(&flagLockfile, "lockfile", ".agent-mesh.json", "Path to lockfile")
	cmd.Flags().BoolVar(&flagJSON, "json", false, "Emit machine-readable JSON output")
	return cmd
}

func newPruneCmd(op contracts.MeshOperator) *cobra.Command {
	var flagScope string
	var flagLockfile string
	var flagDryRun bool
	var flagJSON bool

	cmd := &cobra.Command{
		Use:   "prune",
		Short: "Remove orphan plugin directories not declared in .agent-mesh.json",
		RunE: func(cmd *cobra.Command, args []string) error {
			lock, err := op.ReadLockfile(flagLockfile)
			if err != nil {
				return err
			}
			removed, err := op.PruneOrphans(lock, flagScope, flagDryRun)
			if err != nil {
				return err
			}
			if flagJSON {
				return printJSON(cmd, map[string]any{"dryRun": flagDryRun, "pruned": removed})
			}
			ui.PrintHeader("Agent Mesh Prune")
			if len(removed) == 0 {
				ui.PrintPass("No orphan plugins detected")
			} else {
				for _, r := range removed {
					ui.PrintInfo(fmt.Sprintf("Pruned orphan plugin: %s", r))
				}
			}
			return nil
		},
	}

	cmd.Flags().StringVar(&flagScope, "scope", "user", "Scope (user or project)")
	cmd.Flags().StringVar(&flagLockfile, "lockfile", ".agent-mesh.json", "Path to lockfile")
	cmd.Flags().BoolVar(&flagDryRun, "dry-run", false, "Preview prune without deleting directories")
	cmd.Flags().BoolVar(&flagJSON, "json", false, "Emit machine-readable JSON output")
	return cmd
}

func parseTargets(raw string) []string {
	if raw == "" || raw == "all" {
		return []string{"antigravity", "claude", "copilot"}
	}
	var out []string
	for _, part := range strings.Split(raw, ",") {
		if t := strings.TrimSpace(part); t != "" {
			out = append(out, t)
		}
	}
	return out
}

func printJSON(cmd *cobra.Command, v any) error {
	enc := json.NewEncoder(cmd.OutOrStdout())
	enc.SetIndent("", "  ")
	return enc.Encode(v)
}

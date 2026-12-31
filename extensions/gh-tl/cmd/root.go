package cmd

import (
	"github.com/spf13/cobra"
	"github.com/tupynambalucas-dev/foundation/extensions/gh-tl/domains/distro"
	"github.com/tupynambalucas-dev/foundation/extensions/gh-tl/domains/host"
	"github.com/tupynambalucas-dev/foundation/extensions/gh-tl/domains/mesh"
	"github.com/tupynambalucas-dev/foundation/extensions/gh-tl/domains/onboard"
)

var rootCmd = &cobra.Command{
	Use:   "tl",
	Short: "Tupynamba Lucas Enterprise Developer Workstation & WSL2 CLI Suite",
	Long: `tl (also invoked via 'gh tl') is the centralized developer
workstation CLI for the tupynambalucas-dev ecosystem, orchestrating WSL2 custom
distributions (.wsl), cryptographic SSH signing, Windows host readiness, and Agent Mesh sync.`,
}

// SetVersion configures the root CLI version string injected at build time.
func SetVersion(v string) {
	rootCmd.Version = v
}

// Execute runs the root CLI command suite.
func Execute() error {
	return rootCmd.Execute()
}

func init() {
	rootCmd.AddCommand(onboard.NewOnboardCmd())
	rootCmd.AddCommand(onboard.NewVerifyCmd())
	rootCmd.AddCommand(distro.NewDistroCmd())
	rootCmd.AddCommand(host.NewHostCmd())
	rootCmd.AddCommand(mesh.NewMeshCmd())
}

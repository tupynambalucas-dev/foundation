package main

import (
	"fmt"
	"os"
	"strings"

	"github.com/spf13/cobra"
	"github.com/tupynambalucas-dev/foundation/extensions/gh-ssh/domains/menu"
	"github.com/tupynambalucas-dev/foundation/extensions/gh-ssh/internal/sshops"
	"github.com/tupynambalucas-dev/foundation/extensions/gh-ssh/internal/ui"
	"github.com/tupynambalucas-dev/foundation/extensions/gh-ssh/internal/vault"
)

var (
	version = "dev"
	commit  = "none"
	date    = "unknown"
)

func main() {
	var vaultDir string

	rootCmd := &cobra.Command{
		Use:     "gh-ssh",
		Version: fmt.Sprintf("%s (commit %s, built %s)", version, commit, date),
		Short:   "Interactive SSH key vault, connection manager, and GitHub signing key extension",
		RunE: func(_ *cobra.Command, _ []string) error {
			return menu.RunInteractive(resolveDir(vaultDir))
		},
	}

	rootCmd.PersistentFlags().StringVar(&vaultDir, "dir", "", "Override SSH vault directory (defaults to GH_SSH_DIR or org/user/ssh)")

	listCmd := &cobra.Command{
		Use:   "list",
		Short: "List all SSH keys discovered in the vault",
		RunE: func(_ *cobra.Command, _ []string) error {
			keys, err := vault.DiscoverKeys(resolveDir(vaultDir))
			if err != nil {
				return err
			}
			menu.PrintKeyTable(keys)
			return nil
		},
	}

	connectCmd := &cobra.Command{
		Use:   "connect <name>",
		Short: "Load a named SSH key into ssh-agent",
		Args:  cobra.ExactArgs(1),
		RunE: func(_ *cobra.Command, args []string) error {
			k, err := findByName(resolveDir(vaultDir), args[0])
			if err != nil {
				return err
			}
			if err := sshops.ConnectAgent(*k); err != nil {
				return err
			}
			ui.PrintSuccess(fmt.Sprintf("Connected '%s' in ssh-agent.", k.Name))
			return nil
		},
	}

	disconnectCmd := &cobra.Command{
		Use:   "disconnect <name>",
		Short: "Remove a named SSH key from ssh-agent",
		Args:  cobra.ExactArgs(1),
		RunE: func(_ *cobra.Command, args []string) error {
			k, err := findByName(resolveDir(vaultDir), args[0])
			if err != nil {
				return err
			}
			if err := sshops.DisconnectAgent(*k); err != nil {
				return err
			}
			ui.PrintSuccess(fmt.Sprintf("Disconnected '%s' from ssh-agent.", k.Name))
			return nil
		},
	}

	rootCmd.AddCommand(listCmd, connectCmd, disconnectCmd)

	if err := rootCmd.Execute(); err != nil {
		ui.PrintError(err.Error())
		os.Exit(1)
	}
}

func resolveDir(flagDir string) string {
	if strings.TrimSpace(flagDir) != "" {
		return flagDir
	}
	return vault.ResolveVaultDir()
}

func findByName(dir, query string) (*vault.KeyMetadata, error) {
	keys, err := vault.DiscoverKeys(dir)
	if err != nil {
		return nil, err
	}
	q := strings.ToLower(strings.TrimSpace(query))
	for i := range keys {
		if strings.ToLower(keys[i].Name) == q || strings.Contains(strings.ToLower(keys[i].Name), q) {
			return &keys[i], nil
		}
	}
	return nil, fmt.Errorf("SSH key matching %q not found in %s", query, dir)
}

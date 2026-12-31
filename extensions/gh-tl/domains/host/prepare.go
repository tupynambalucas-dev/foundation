package host

import (
	"fmt"
	"os"
	"path/filepath"
	"strings"

	"github.com/spf13/cobra"
	"github.com/tupynambalucas-dev/foundation/extensions/gh-tl/internal/config"
	"github.com/tupynambalucas-dev/foundation/extensions/gh-tl/internal/contracts"
	"github.com/tupynambalucas-dev/foundation/extensions/gh-tl/internal/ui"
)

const defaultWSLConfigTemplate = `[wsl2]
memory=16GB
processors=8
swap=4GB
localhostForwarding=true
nestedVirtualization=true
dnsTunneling=true
autoProxy=true

[experimental]
autoMemoryReclaim=gradual
sparseVhd=true
bestEffortDnsParsing=true
`

func toFileURI(localPath string) (string, error) {
	absPath, err := filepath.Abs(localPath)
	if err != nil {
		return "", fmt.Errorf("failed to resolve local manifest path %q: %w", localPath, err)
	}
	if _, err := os.Stat(absPath); err != nil {
		return "", fmt.Errorf("local manifest not found at %q: %w", absPath, err)
	}
	normalized := strings.ReplaceAll(absPath, "\\", "/")
	if !strings.HasPrefix(normalized, "/") {
		normalized = "/" + normalized
	}
	return "file://" + normalized, nil
}

func newPrepareCmd(operator contracts.WSLDistroOperator) *cobra.Command {
	var (
		flagCatalogURL    string
		flagLocalManifest string
		flagClearOverride bool
		flagSkipWSLConfig bool
		flagSkipWallpaper bool
	)

	cmd := &cobra.Command{
		Use:   "prepare",
		Short: "Prepare Windows 11 host with registry catalog, .wslconfig, and terminal assets",
		RunE: func(cmd *cobra.Command, args []string) error {
			ui.PrintHeader("tupynambalucas-dev Windows Host Readiness Preparation")

			// 1. Windows Registry Catalog Federation (or Clear Override)
			ui.PrintSubheader("1. Windows Registry ModernDistributions Enrollment")
			if flagClearOverride {
				if err := operator.ClearCatalogURL(); err != nil {
					ui.PrintWarn(fmt.Sprintf("Could not clear DistributionListUrlAppend registry key: %v", err))
				} else {
					ui.PrintPass("Cleared DistributionListUrlAppend from HKLM\\...\\Lxss")
				}
			} else {
				catalogURL := config.DefaultCatalogURL
				if flagLocalManifest != "" {
					fileURI, err := toFileURI(flagLocalManifest)
					if err != nil {
						return err
					}
					catalogURL = fileURI
				} else if flagCatalogURL != "" {
					catalogURL = flagCatalogURL
				}

				if err := operator.SetCatalogURL(catalogURL); err != nil {
					ui.PrintWarn(fmt.Sprintf("Could not write registry key directly: %v", err))
					ui.PrintInfo("To enroll manually, import virtualization/registry/tupynambalucas-dev.reg as Administrator.")
				} else {
					ui.PrintPass(fmt.Sprintf("Enrolled catalog URL in HKLM\\...\\Lxss: %s", catalogURL))
				}
			}

			// 2. Non-Destructive .wslconfig Deployment
			if !flagSkipWSLConfig {
				ui.PrintSubheader("2. Hypervisor Configuration (.wslconfig)")
				home, err := os.UserHomeDir()
				if err != nil {
					ui.PrintWarn(fmt.Sprintf("Could not determine user home directory: %v", err))
				} else {
					targetPath := filepath.Join(home, ".wslconfig")
					backupPath := filepath.Join(home, ".wslconfig.bak")

					if _, err := os.Stat(targetPath); err == nil {
						data, readErr := os.ReadFile(targetPath)
						if readErr == nil {
							_ = os.WriteFile(backupPath, data, 0o600)
							ui.PrintInfo(fmt.Sprintf("Existing .wslconfig backed up to %s", backupPath))
						}
					}

					templateContent := defaultWSLConfigTemplate
					exampleCandidate := filepath.Join("virtualization", "config", ".wslconfig.example")
					if raw, readErr := os.ReadFile(exampleCandidate); readErr == nil {
						templateContent = string(raw)
					}

					if writeErr := os.WriteFile(targetPath, []byte(templateContent), 0o600); writeErr != nil {
						ui.PrintWarn(fmt.Sprintf("Failed writing %s: %v", targetPath, writeErr))
					} else {
						ui.PrintPass(fmt.Sprintf("Deployed authoritative .wslconfig to %s", targetPath))
					}
				}
			}

			// 3. Windows Terminal Fragment Wallpaper Staging
			if !flagSkipWallpaper {
				ui.PrintSubheader("3. Windows Terminal Fragment Wallpaper Staging")
				localApp := os.Getenv("LOCALAPPDATA")
				if localApp != "" {
					fragmentDir := filepath.Join(localApp, "Microsoft", "Windows Terminal", "Fragments", "Microsoft.WSL")
					if mkErr := os.MkdirAll(fragmentDir, 0o750); mkErr == nil {
						wallpaperTarget := filepath.Join(fragmentDir, "monygang.png")
						wallpaperSource := filepath.Join("distributions", "shared", "assets", "monygang.png")

						if srcData, srcErr := os.ReadFile(wallpaperSource); srcErr == nil {
							if writeErr := os.WriteFile(wallpaperTarget, srcData, 0o600); writeErr == nil {
								ui.PrintPass(fmt.Sprintf("Staged terminal wallpaper to %s", wallpaperTarget))
							} else {
								ui.PrintWarn(fmt.Sprintf("Could not write wallpaper: %v", writeErr))
							}
						} else {
							ui.PrintInfo("Wallpaper source not found in working directory (skipped)")
						}
					}
				}
			}

			fmt.Println()
			ui.PrintPass("Host preparation completed. Run 'gh tl host verify' to validate readiness gates.")
			return nil
		},
	}

	cmd.Flags().StringVar(&flagCatalogURL, "catalog-url", "", "Custom catalog URL override")
	cmd.Flags().StringVar(&flagLocalManifest, "local-manifest", "", "Local path to DistributionInfo.json to enroll as file:/// URI override")
	cmd.Flags().BoolVar(&flagClearOverride, "clear-override", false, "Remove DistributionListUrlAppend registry override")
	cmd.Flags().BoolVar(&flagSkipWSLConfig, "skip-wslconfig", false, "Skip .wslconfig deployment")
	cmd.Flags().BoolVar(&flagSkipWallpaper, "skip-wallpaper", false, "Skip wallpaper staging")
	return cmd
}

package onboard

import (
	"errors"
	"fmt"
	"os"
	"path/filepath"

	"github.com/spf13/cobra"
	"github.com/tupynambalucas-dev/foundation/extensions/gh-tl/internal/config"
	"github.com/tupynambalucas-dev/foundation/extensions/gh-tl/internal/git"
	"github.com/tupynambalucas-dev/foundation/extensions/gh-tl/internal/github"
	"github.com/tupynambalucas-dev/foundation/extensions/gh-tl/internal/ssh"
	"github.com/tupynambalucas-dev/foundation/extensions/gh-tl/internal/ui"
)

// Options encapsulates command-local onboarding flags to prevent cross-invocation global state leakage.
type Options struct {
	Name       string
	Email      string
	KeyPath    string
	Org        string
	SkipUpload bool
	VerifyOnly bool
}

// NewOnboardCmd creates and configures the 'onboard' cobra command.
func NewOnboardCmd() *cobra.Command {
	opts := Options{
		Email: config.DefaultEmail,
		Org:   config.DefaultOrg,
	}

	cmd := &cobra.Command{
		Use:   "onboard",
		Short: "Automated workstation provisioning, SSH key generation, and identity isolation",
		Long: `Configures cryptographic SSH signing, conditional Git identities via
hasconfig:remote.*.url, multi-repo tooling, and registers SSH keys with GitHub API.`,
		RunE: func(cmd *cobra.Command, args []string) error {
			if opts.VerifyOnly {
				return RunVerify()
			}
			return RunSetupWithOptions(opts)
		},
	}

	cmd.Flags().StringVar(&opts.Name, "name", "", "Developer full name for Git commits")
	cmd.Flags().StringVar(&opts.Email, "email", config.DefaultEmail, "Corporate email address")
	cmd.Flags().StringVar(&opts.KeyPath, "key-path", "", "Target SSH private key path (defaults to ~/.ssh/github_tupynambalucas-dev_ed25519)")
	cmd.Flags().StringVar(&opts.Org, "org", config.DefaultOrg, "Target GitHub organization name")
	cmd.Flags().BoolVar(&opts.SkipUpload, "skip-upload", false, "Skip registering SSH keys via GitHub API")
	cmd.Flags().BoolVar(&opts.VerifyOnly, "verify", false, "Execute pre-flight readiness verification only")

	return cmd
}

// RunSetup executes the end-to-end automated workstation bootstrapping workflow with default options.
func RunSetup() error {
	return RunSetupWithOptions(Options{
		Email: config.DefaultEmail,
		Org:   config.DefaultOrg,
	})
}

// RunSetupWithOptions executes the end-to-end automated workstation bootstrapping workflow.
func RunSetupWithOptions(opts Options) error {
	ui.PrintHeader("tupynambalucas-dev Workstation Automated Bootstrapper")

	if opts.Org == "" {
		opts.Org = config.DefaultOrg
	}
	if opts.Email == "" {
		opts.Email = config.DefaultEmail
	}

	home, err := os.UserHomeDir()
	if err != nil {
		return fmt.Errorf("could not determine home directory: %w", err)
	}

	gitAdapter := git.NewAdapter()

	// 1. Verify Git version prerequisite
	ui.PrintSubheader("[1/7] Inspecting Git Prerequisites")
	major, minor, patch, raw, err := gitAdapter.GetVersion()
	if err != nil {
		return fmt.Errorf("git is not installed or not available in PATH: %w", err)
	}
	ver := git.Version{Major: major, Minor: minor, Patch: patch}
	minVer := git.Version{Major: 2, Minor: 36, Patch: 0}
	if !ver.GreaterOrEqual(minVer) {
		return fmt.Errorf("git %s detected. Version >= 2.36.0 is strictly required for conditional includes and SSH signing", ver.String())
	}
	ui.PrintPass(fmt.Sprintf("%s detected", raw))

	// 2. Resolve Developer Identity
	ui.PrintSubheader("[2/7] Resolving Developer Identity")
	devName := opts.Name
	devEmail := opts.Email

	ghUser, ghErr := github.GetCurrentUser()
	if ghErr == nil && ghUser != nil {
		ui.PrintInfo(fmt.Sprintf("Authenticated as GitHub user: @%s (%s)", ghUser.Login, ghUser.Name))
		if devName == "" {
			if ghUser.Name != "" {
				devName = ghUser.Name
			} else {
				devName = ghUser.Login
			}
		}
	} else {
		ui.PrintWarn("GitHub CLI is not currently authenticated. Key upload will be skipped if unauthenticated.")
	}

	if devName == "" {
		existingName, _ := gitAdapter.GetConfig("user.name")
		if existingName != "" {
			devName = existingName
		} else {
			devName = "tupynambalucasdev"
		}
	}
	ui.PrintPass(fmt.Sprintf("Name: %s", devName))
	ui.PrintPass(fmt.Sprintf("Email: %s", devEmail))

	// 3. Provision SSH Ed25519 Keypair
	ui.PrintSubheader("[3/7] Provisioning Corporate Ed25519 SSH Keypair")
	sshDir, err := ssh.EnsureSSHDirectory()
	if err != nil {
		return err
	}

	keyPath := opts.KeyPath
	if keyPath == "" {
		keyPath = filepath.Join(sshDir, fmt.Sprintf("github_%s_ed25519", opts.Org))
	}
	pubKeyPath := keyPath + ".pub"

	if !ssh.KeyExists(keyPath) {
		ui.PrintInfo(fmt.Sprintf("Generating Ed25519 keypair at %s...", keyPath))
		if err := ssh.GenerateEd25519Key(keyPath, devEmail); err != nil {
			return err
		}
		ui.PrintPass("SSH keypair generated successfully")
	} else {
		ui.PrintPass(fmt.Sprintf("Existing keypair found at %s", keyPath))
	}

	pubKeyContent, err := ssh.ReadPublicKey(pubKeyPath)
	if err != nil {
		return err
	}

	// 4. Register SSH Key with GitHub API (Authentication + Signing)
	ui.PrintSubheader("[4/7] Synchronizing SSH Key with GitHub API")
	if !opts.SkipUpload && ghErr == nil {
		hostname, _ := os.Hostname()
		if hostname == "" {
			hostname = "workstation"
		}

		authTitle := fmt.Sprintf("[%s Auth] %s", opts.Org, hostname)
		createdAuth, errAuth := github.RegisterAuthKey(authTitle, pubKeyContent)
		switch {
		case errAuth != nil:
			if errors.Is(errAuth, github.ErrFineGrainedPAT) {
				ui.PrintWarn("Authentication key upload skipped: Fine-Grained Personal Access Token cannot manage SSH keys via API")
			} else {
				ui.PrintWarn(fmt.Sprintf("Failed registering auth key: %v", errAuth))
			}
		case createdAuth:
			ui.PrintPass(fmt.Sprintf("Authentication key registered: '%s'", authTitle))
		default:
			ui.PrintPass("Authentication key already registered on GitHub profile")
		}

		signTitle := fmt.Sprintf("[%s Sign] %s", opts.Org, hostname)
		createdSign, errSign := github.RegisterSigningKey(signTitle, pubKeyContent)
		switch {
		case errSign != nil:
			if errors.Is(errSign, github.ErrFineGrainedPAT) {
				ui.PrintWarn("Signing key upload skipped: Fine-Grained Personal Access Token cannot manage SSH keys via API")
				ui.PrintInfo("Remediation Option 1 (Automated): Run 'gh auth login --web -s admin:public_key,admin:ssh_signing_key' and rerun 'gh tl onboard'")
				ui.PrintInfo("Remediation Option 2 (Manual): Register public key at https://github.com/settings/keys as a Signing Key")
			} else {
				ui.PrintWarn(fmt.Sprintf("Failed registering signing key: %v", errSign))
			}
		case createdSign:
			ui.PrintPass(fmt.Sprintf("Signing key registered: '%s'", signTitle))
		default:
			ui.PrintPass("Signing key already registered on GitHub profile")
		}
	} else {
		ui.PrintInfo("Key upload skipped (flag --skip-upload or unauthenticated)")
	}

	// 5. Setup Isolated Corporate Git Configuration
	ui.PrintSubheader("[5/7] Configuring Isolated Corporate Git Identity")
	corpConfigPath := filepath.Join(home, fmt.Sprintf(".gitconfig-%s", opts.Org))
	allowedSignersPath := filepath.Join(sshDir, "allowed_signers")

	if err := config.SetupCorporateGitConfig(devName, devEmail, pubKeyPath, allowedSignersPath, corpConfigPath); err != nil {
		return err
	}
	ui.PrintPass(fmt.Sprintf("Corporate configuration written to %s", corpConfigPath))

	if err := config.SetupGlobalConditionalIncludes(corpConfigPath, opts.Org); err != nil {
		return err
	}
	ui.PrintPass(fmt.Sprintf("Bound conditional includes via hasconfig:remote.*.url for '%s'", opts.Org))

	// 6. Apply Global Baseline Defaults & Allowed Signers
	ui.PrintSubheader("[6/7] Applying Global Defaults and Trust Store")
	if err := config.ApplyGlobalGitDefaults(); err != nil {
		return err
	}
	ui.PrintPass("Applied standard Git defaults (defaultBranch=main, gpg.format=ssh, commit.gpgsign=true)")

	if err := ssh.UpdateAllowedSigners(allowedSignersPath, devEmail, pubKeyContent); err != nil {
		return err
	}
	ui.PrintPass(fmt.Sprintf("Updated %s with local developer public key", allowedSignersPath))

	// 7. Execute Post-Setup Verification
	ui.PrintSubheader("[7/7] Validating Pre-Flight Verification Gates")
	fmt.Println()
	return RunVerify()
}

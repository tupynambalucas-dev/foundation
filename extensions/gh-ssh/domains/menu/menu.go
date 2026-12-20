package menu

import (
	"bufio"
	"fmt"
	"os"
	"strconv"
	"strings"

	"github.com/tupynambalucas-dev/foundation/extensions/gh-ssh/internal/sshops"
	"github.com/tupynambalucas-dev/foundation/extensions/gh-ssh/internal/ui"
	"github.com/tupynambalucas-dev/foundation/extensions/gh-ssh/internal/vault"
)

// RunInteractive launches the styled interactive SSH vault & connection menu.
func RunInteractive(vaultDir string) error {
	reader := bufio.NewReader(os.Stdin)

	for {
		keys, err := vault.DiscoverKeys(vaultDir)
		if err != nil {
			ui.PrintError(err.Error())
			return err
		}

		loadedCount := 0
		for _, k := range keys {
			if k.InAgent {
				loadedCount++
			}
		}

		ui.PrintBanner(vaultDir, len(keys), loadedCount)
		fmt.Printf("  [1] %s\n", ui.Bold("List SSH Keys & Connections"))
		fmt.Printf("  [2] %s\n", ui.Bold("Connect Key (Load into ssh-agent / Open SSH)"))
		fmt.Printf("  [3] %s\n", ui.Bold("Disconnect Key (Remove from ssh-agent)"))
		fmt.Printf("  [4] %s\n", ui.Bold("Create New Ed25519 SSH Key (Interactive)"))
		fmt.Printf("  [5] %s\n", ui.Bold("Register Public Key on GitHub (Auth vs Signing)"))
		fmt.Printf("  [6] %s\n", ui.Bold("Disconnect All Keys from ssh-agent"))
		fmt.Printf("  [0] %s\n", ui.Bold("Exit Menu"))
		ui.PrintDivider()

		choice := prompt(reader, "Select an option [0-6]: ")

		switch choice {
		case "0", "q", "exit":
			fmt.Println()
			ui.PrintSuccess("Exiting SSH Menu.")
			return nil
		case "1":
			PrintKeyTable(keys)
		case "2":
			handleConnectFlow(reader, keys)
		case "3":
			handleDisconnectFlow(reader, keys)
		case "4":
			handleCreateFlow(reader, vaultDir)
		case "5":
			handleGitHubSyncFlow(reader, keys)
		case "6":
			if err := sshops.DisconnectAll(); err != nil {
				ui.PrintError(err.Error())
			} else {
				ui.PrintSuccess("All keys removed from ssh-agent.")
			}
		default:
			ui.PrintError("Invalid option. Choose between 0 and 6.")
		}

		fmt.Println()
		prompt(reader, "Press Enter to return to the menu...")
	}
}

func PrintKeyTable(keys []vault.KeyMetadata) {
	if len(keys) == 0 {
		ui.PrintWarn("No SSH public keys (*.pub) found in vault.")
		return
	}
	fmt.Println()
	for i, k := range keys {
		status := ui.Gray("[IDLE]")
		if k.InAgent {
			status = ui.Green("[CONNECTED]")
		}
		target := k.Target
		if target == "" {
			target = "-"
		}
		fmt.Printf("  [%d] %s %s  scope=%s  target=%s\n      fp=%s\n",
			i+1,
			status,
			ui.Bold(ui.Cyan(k.Name)),
			ui.Yellow(k.Scope),
			target,
			ui.Gray(k.Fingerprint),
		)
	}
}

func selectKey(reader *bufio.Reader, keys []vault.KeyMetadata, label string) (*vault.KeyMetadata, bool) {
	PrintKeyTable(keys)
	if len(keys) == 0 {
		return nil, false
	}
	raw := prompt(reader, fmt.Sprintf("%s [1-%d] (0 to cancel): ", label, len(keys)))
	idx, err := strconv.Atoi(raw)
	if err != nil || idx < 1 || idx > len(keys) {
		return nil, false
	}
	return &keys[idx-1], true
}

func handleConnectFlow(reader *bufio.Reader, keys []vault.KeyMetadata) {
	selected, ok := selectKey(reader, keys, "Select key to connect")
	if !ok {
		return
	}
	ui.PrintInfo(fmt.Sprintf("Loading '%s' into ssh-agent...", selected.Name))
	if err := sshops.ConnectAgent(*selected); err != nil {
		ui.PrintError(err.Error())
		return
	}
	ui.PrintSuccess(fmt.Sprintf("Key '%s' loaded into ssh-agent.", selected.Name))

	if selected.Target != "" && selected.Target != "none" && selected.Target != "signing" {
		openNow := strings.ToLower(prompt(reader, fmt.Sprintf("Open interactive SSH session to %s? [y/N]: ", selected.Target)))
		if openNow == "y" || openNow == "yes" {
			if err := sshops.OpenSession(*selected); err != nil {
				ui.PrintError(err.Error())
			}
		}
	}
}

func handleDisconnectFlow(reader *bufio.Reader, keys []vault.KeyMetadata) {
	selected, ok := selectKey(reader, keys, "Select key to disconnect")
	if !ok {
		return
	}
	if err := sshops.DisconnectAgent(*selected); err != nil {
		ui.PrintError(err.Error())
		return
	}
	ui.PrintSuccess(fmt.Sprintf("Key '%s' disconnected from ssh-agent.", selected.Name))
}

func handleCreateFlow(reader *bufio.Reader, vaultDir string) {
	connName := prompt(reader, "Connection display name (e.g. tupijara-vps, agent-mesh-signing): ")
	if connName == "" {
		ui.PrintError("Connection name is required.")
		return
	}
	defaultFile := strings.ReplaceAll(strings.ToLower(connName), " ", "_") + "_ed25519"
	fileName := prompt(reader, fmt.Sprintf("Key file name [%s]: ", defaultFile))
	if fileName == "" {
		fileName = defaultFile
	}
	scope := prompt(reader, "Scope (org | client | agent-mesh | personal) [general]: ")
	if scope == "" {
		scope = "general"
	}
	target := prompt(reader, "Target (user@host:22, git@github.com, or signing) [none]: ")
	passphrase := prompt(reader, "Passphrase (leave empty for unattended/non-interactive): ")

	pubPath, err := sshops.CreateKey(vaultDir, fileName, connName, target, scope, passphrase)
	if err != nil {
		ui.PrintError(err.Error())
		return
	}
	ui.PrintSuccess(fmt.Sprintf("SSH key created in vault: %s", pubPath))

	registerNow := strings.ToLower(prompt(reader, "Register this new key on your GitHub personal account now? [y/N]: "))
	if registerNow == "y" || registerNow == "yes" {
		keyType := strings.ToLower(prompt(reader, "GitHub key type (authentication | signing | both) [signing]: "))
		if keyType == "" {
			keyType = "signing"
		}
		meta := vault.KeyMetadata{Name: connName, PublicPath: pubPath}
		if err := sshops.RegisterGitHubKey(meta, keyType); err != nil {
			ui.PrintError(err.Error())
			return
		}
		ui.PrintSuccess(fmt.Sprintf("Key '%s' registered on GitHub (%s).", connName, keyType))
	}
}

func handleGitHubSyncFlow(reader *bufio.Reader, keys []vault.KeyMetadata) {
	selected, ok := selectKey(reader, keys, "Select key to upload to GitHub")
	if !ok {
		return
	}
	keyType := strings.ToLower(prompt(reader, "GitHub key type (authentication | signing | both) [signing]: "))
	if keyType == "" {
		keyType = "signing"
	}
	if err := sshops.RegisterGitHubKey(*selected, keyType); err != nil {
		ui.PrintError(err.Error())
		return
	}
	ui.PrintSuccess(fmt.Sprintf("Key '%s' registered on GitHub as %s key.", selected.Name, keyType))
}

func prompt(reader *bufio.Reader, label string) string {
	fmt.Print(label)
	text, _ := reader.ReadString('\n')
	return strings.TrimSpace(text)
}

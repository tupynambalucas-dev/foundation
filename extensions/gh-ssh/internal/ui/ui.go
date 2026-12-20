package ui

import (
	"fmt"
	"os"

	"github.com/cli/go-gh/v2/pkg/term"
)

var isTerminal = term.IsTerminal(os.Stdout)

const (
	colorReset  = "\033[0m"
	colorBold   = "\033[1m"
	colorRed    = "\033[31m"
	colorGreen  = "\033[32m"
	colorYellow = "\033[33m"
	colorBlue   = "\033[34m"
	colorCyan   = "\033[36m"
	colorGray   = "\033[90m"
)

func colorize(code, text string) string {
	if !isTerminal {
		return text
	}
	return code + text + colorReset
}

func Bold(text string) string   { return colorize(colorBold, text) }
func Blue(text string) string   { return colorize(colorBlue, text) }
func Cyan(text string) string   { return colorize(colorCyan, text) }
func Green(text string) string  { return colorize(colorGreen, text) }
func Yellow(text string) string { return colorize(colorYellow, text) }
func Red(text string) string    { return colorize(colorRed, text) }
func Gray(text string) string   { return colorize(colorGray, text) }

func PrintBanner(vaultDir string, keyCount int, loadedCount int) {
	fmt.Println(Blue("============================================================"))
	fmt.Println(Bold(Cyan("         TUPYNAMBA LUCAS - SSH KEY & CONNECTION MENU        ")))
	fmt.Println(Blue("============================================================"))
	fmt.Printf("   Vault Path : %s\n", Bold(Green(vaultDir)))
	fmt.Printf("   Keys Found : %s   |   Loaded in ssh-agent: %s\n", Bold(Yellow(fmt.Sprintf("%d", keyCount))), Bold(Cyan(fmt.Sprintf("%d", loadedCount))))
	fmt.Println(Blue("------------------------------------------------------------"))
}

func PrintDivider() {
	fmt.Println(Blue("------------------------------------------------------------"))
}

func PrintInfo(msg string) {
	fmt.Println(Bold(Blue("[INFO] ")) + msg)
}

func PrintSuccess(msg string) {
	fmt.Println(Bold(Green("[SUCCESS] ")) + msg)
}

func PrintWarn(msg string) {
	fmt.Println(Bold(Yellow("[WARN] ")) + msg)
}

func PrintError(msg string) {
	fmt.Println(Bold(Red("[ERROR] ")) + msg)
}

package host

import (
	"os"
	"path/filepath"
	"strings"
	"testing"

	"github.com/tupynambalucas-dev/foundation/extensions/gh-tl/internal/contracts"
)

type mockHostOperator struct {
	catalogURL string
	setErr     error
	clearErr   error
	cleared    bool
	isAdmin    bool
	installed  []contracts.InstalledDistro
}

func (m *mockHostOperator) ListInstalledDistros() ([]contracts.InstalledDistro, error) {
	return m.installed, nil
}

func (m *mockHostOperator) FetchCatalogManifest(source string) (*contracts.DistributionManifest, error) {
	return nil, nil
}

func (m *mockHostOperator) VerifyFileSHA256(filePath, expectedHexHash string) (bool, error) {
	return true, nil
}

func (m *mockHostOperator) InstallFromCatalog(distroName string) error {
	return nil
}

func (m *mockHostOperator) InstallFromFile(wslFilePath, distroName string) error {
	return nil
}

func (m *mockHostOperator) GetCatalogURL() (string, error) {
	return m.catalogURL, nil
}

func (m *mockHostOperator) SetCatalogURL(url string) error {
	if m.setErr != nil {
		return m.setErr
	}
	m.catalogURL = url
	return nil
}

func (m *mockHostOperator) ClearCatalogURL() error {
	if m.clearErr != nil {
		return m.clearErr
	}
	m.cleared = true
	m.catalogURL = ""
	return nil
}

func (m *mockHostOperator) IsAdmin() bool {
	return m.isAdmin
}

func TestNewHostCmdWiring(t *testing.T) {
	tmpHome := t.TempDir()
	t.Setenv("HOME", tmpHome)
	t.Setenv("USERPROFILE", tmpHome)
	if err := os.WriteFile(filepath.Join(tmpHome, ".wslconfig"), []byte(defaultWSLConfigTemplate), 0o644); err != nil {
		t.Fatal(err)
	}

	mock := &mockHostOperator{
		catalogURL: "https://github.com/tupynambalucas-dev/foundation/releases/latest/download/DistributionInfo.json",
		isAdmin:    true,
		installed:  []contracts.InstalledDistro{{Name: "tupynambalucas-dev", State: "Running", Version: "2"}},
	}

	cmd := NewHostCmd(mock)
	if cmd == nil {
		t.Fatal("expected NewHostCmd to return non-nil command")
	}

	cmd.SetArgs([]string{"verify"})
	if err := cmd.Execute(); err != nil {
		t.Fatalf("expected host verify to execute without error, got: %v", err)
	}

	cmd.SetArgs([]string{"prepare", "--skip-wslconfig", "--skip-wallpaper"})
	if err := cmd.Execute(); err != nil {
		t.Fatalf("expected host prepare to execute without error, got: %v", err)
	}

	// Test --local-manifest override
	localManifest := filepath.Join(tmpHome, "DistributionInfo.json")
	if err := os.WriteFile(localManifest, []byte(`{"ModernDistributions":{}}`), 0o644); err != nil {
		t.Fatal(err)
	}
	cmdLocal := NewHostCmd(mock)
	cmdLocal.SetArgs([]string{"prepare", "--local-manifest", localManifest, "--skip-wslconfig", "--skip-wallpaper"})
	if err := cmdLocal.Execute(); err != nil {
		t.Fatalf("expected host prepare --local-manifest to succeed, got: %v", err)
	}
	if !strings.HasPrefix(mock.catalogURL, "file:///") {
		t.Fatalf("expected file:/// URI in catalogURL, got %q", mock.catalogURL)
	}

	// Test --clear-override
	cmdClear := NewHostCmd(mock)
	cmdClear.SetArgs([]string{"prepare", "--clear-override", "--skip-wslconfig", "--skip-wallpaper"})
	if err := cmdClear.Execute(); err != nil {
		t.Fatalf("expected host prepare --clear-override to succeed, got: %v", err)
	}
	if !mock.cleared || mock.catalogURL != "" {
		t.Fatalf("expected catalog override to be cleared, got cleared=%v url=%q", mock.cleared, mock.catalogURL)
	}

	// Test verify returns non-nil error when catalog is missing
	cmdFail := NewHostCmd(mock)
	cmdFail.SetArgs([]string{"verify"})
	if err := cmdFail.Execute(); err == nil {
		t.Fatal("expected host verify to return non-nil error when catalog URL is missing")
	}
}

func TestClassifyCFVersionOutput(t *testing.T) {
	if got := classifyCFVersionOutput("cf · v0.15.0"); got != cfCLIOfficial {
		t.Fatalf("expected official Cloudflare cf CLI, got %v", got)
	}
	if got := classifyCFVersionOutput("cf version 8.7.5+abc123"); got != cfCLICloudFoundryCollision {
		t.Fatalf("expected Cloud Foundry collision detection, got %v", got)
	}
	if got := classifyCFVersionOutput(""); got != cfCLIMissing {
		t.Fatalf("expected missing status for empty output, got %v", got)
	}
}

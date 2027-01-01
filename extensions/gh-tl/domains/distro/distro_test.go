package distro

import (
	"fmt"
	"testing"

	"github.com/tupynambalucas-dev/foundation/extensions/gh-tl/internal/contracts"
)

type mockWSLOperator struct {
	manifest          *contracts.DistributionManifest
	installed         []contracts.InstalledDistro
	verifyResult      bool
	installedCatalog  string
	installedFilePath string
	installedFileName string
}

func (m *mockWSLOperator) ListInstalledDistros() ([]contracts.InstalledDistro, error) {
	return m.installed, nil
}

func (m *mockWSLOperator) FetchCatalogManifest(source string) (*contracts.DistributionManifest, error) {
	if m.manifest == nil {
		return nil, fmt.Errorf("no manifest configured")
	}
	return m.manifest, nil
}

func (m *mockWSLOperator) VerifyFileSHA256(filePath, expectedHexHash string) (bool, error) {
	return m.verifyResult, nil
}

func (m *mockWSLOperator) InstallFromCatalog(distroName string) error {
	m.installedCatalog = distroName
	return nil
}

func (m *mockWSLOperator) InstallFromFile(wslFilePath, distroName string) error {
	m.installedFilePath = wslFilePath
	m.installedFileName = distroName
	return nil
}

func (m *mockWSLOperator) GetCatalogURL() (string, error) {
	return "https://github.com/tupynambalucas-dev/foundation/releases/latest/download/DistributionInfo.json", nil
}

func (m *mockWSLOperator) SetCatalogURL(url string) error {
	return nil
}

func (m *mockWSLOperator) ClearCatalogURL() error {
	return nil
}

func (m *mockWSLOperator) IsAdmin() bool {
	return true
}

func TestDistroListCommand(t *testing.T) {
	mock := &mockWSLOperator{
		manifest: &contracts.DistributionManifest{
			ModernDistributions: map[string][]contracts.ModernDistroVersion{
				"tupynambalucas": {
					{
						Name:         "tupynambalucas-development",
						FriendlyName: "tupynambalucas-development (Ubuntu 26.04 LTS Developer Workstation)",
						Default:      true,
					},
					{
						Name:         "tupynambalucas-cluster",
						FriendlyName: "tupynambalucas-cluster (Ubuntu 26.04 LTS Kubernetes Engine k3d)",
						Default:      false,
					},
					{
						Name:         "tupynambalucas-ai",
						FriendlyName: "tupynambalucas-ai (Ubuntu 26.04 LTS Isolated AI Sandbox)",
						Default:      false,
					},
				},
			},
		},
		installed: []contracts.InstalledDistro{
			{Name: "tupynambalucas-development", State: "Running", Version: "2", IsDefault: true},
		},
	}

	cmd := NewDistroCmd(mock)
	cmd.SetArgs([]string{"list", "--catalog", "mock-source"})
	if err := cmd.Execute(); err != nil {
		t.Fatalf("expected distro list to succeed, got error: %v", err)
	}
}

func TestDistroInstallCatalogAndFile(t *testing.T) {
	mock := &mockWSLOperator{verifyResult: true}
	cmd := NewDistroCmd(mock)

	cmd.SetArgs([]string{"install", "tupynambalucas-cluster"})
	if err := cmd.Execute(); err != nil {
		t.Fatalf("expected catalog install to succeed, got: %v", err)
	}
	if mock.installedCatalog != "tupynambalucas-cluster" {
		t.Errorf("expected installedCatalog='tupynambalucas-cluster', got %q", mock.installedCatalog)
	}

	cmdDefault := NewDistroCmd(mock)
	cmdDefault.SetArgs([]string{"install"})
	if err := cmdDefault.Execute(); err != nil {
		t.Fatalf("expected default catalog install to succeed, got: %v", err)
	}
	if mock.installedCatalog != "tupynambalucas" {
		t.Errorf("expected default installedCatalog='tupynambalucas', got %q", mock.installedCatalog)
	}

	cmdFile := NewDistroCmd(mock)
	cmdFile.SetArgs([]string{"install", "tupynambalucas-development", "--from-file", "output/tupynambalucas-development.wsl", "--sha256", "0x1234"})
	if err := cmdFile.Execute(); err != nil {
		t.Fatalf("expected file install to succeed, got: %v", err)
	}
	if mock.installedFilePath != "output/tupynambalucas-development.wsl" || mock.installedFileName != "tupynambalucas-development" {
		t.Errorf("unexpected file install args: path=%q name=%q", mock.installedFilePath, mock.installedFileName)
	}
}

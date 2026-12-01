package contracts

// ArchAsset represents a downloadable WSL distribution archive for a specific CPU architecture.
type ArchAsset struct {
	Url    string `json:"Url"`
	Sha256 string `json:"Sha256"`
}

// ModernDistroVersion represents a single release entry inside ModernDistributions.
type ModernDistroVersion struct {
	Name         string     `json:"Name"`
	FriendlyName string     `json:"FriendlyName"`
	Default      bool       `json:"Default"`
	Amd64Url     *ArchAsset `json:"Amd64Url,omitempty"`
	Arm64Url     *ArchAsset `json:"Arm64Url,omitempty"`
}

// DistributionManifest models the Microsoft WSL 2.4.4+ ModernDistributions JSON schema.
type DistributionManifest struct {
	ModernDistributions map[string][]ModernDistroVersion `json:"ModernDistributions"`
}

// InstalledDistro represents a WSL distribution currently registered on the Windows host.
type InstalledDistro struct {
	Name      string
	State     string
	Version   string
	IsDefault bool
}

// GitConfigReader segregates read-only Git inspections (used by 'tl verify').
type GitConfigReader interface {
	GetVersion() (major, minor, patch int, raw string, err error)
	GetConfig(key string) (string, error)
}

// GitConfigMutator segregates write operations (used by 'tl onboard').
type GitConfigMutator interface {
	GitConfigReader
	SetGlobalConfig(key, value string) error
}

// WSLDistroInspector segregates read-only WSL2 inspections (used by 'tl distro status|list').
type WSLDistroInspector interface {
	ListInstalledDistros() ([]InstalledDistro, error)
	FetchCatalogManifest(source string) (*DistributionManifest, error)
	VerifyFileSHA256(filePath, expectedHexHash string) (bool, error)
	GetCatalogURL() (string, error)
}

// WSLDistroOperator extends inspection with installation actions (used by 'tl distro install').
type WSLDistroOperator interface {
	WSLDistroInspector
	InstallFromCatalog(distroName string) error
	InstallFromFile(wslFilePath, distroName string) error
	SetCatalogURL(url string) error
	IsAdmin() bool
}

// HostRegistryOperator defines methods for reading and configuring host registry catalog federation.
type HostRegistryOperator interface {
	GetCatalogURL() (string, error)
	SetCatalogURL(url string) error
	IsAdmin() bool
}

// HostManager defines host governance operations (.wslconfig, terminal fragments, readiness).
type HostManager interface {
	HostRegistryOperator
	DeployWSLConfig(templateContent string, backupExisting bool) (string, error)
	StageTerminalAsset(sourceBytes []byte, fileName string) error
	CheckWSLReadiness() (bool, string, error)
}

// MeshPluginPin models a single plugin pin inside `.agent-mesh.json`.
type MeshPluginPin struct {
	Version string `json:"version"`
	Sha256  string `json:"sha256,omitempty"`
	Enabled bool   `json:"enabled"`
}

// MeshLockfile models the declarative `.agent-mesh.json` workspace lockfile.
type MeshLockfile struct {
	SchemaVersion string                   `json:"schemaVersion"`
	Preset        string                   `json:"preset"`
	Targets       []string                 `json:"targets"`
	Plugins       map[string]MeshPluginPin `json:"plugins"`
}

// MeshPresetDef models a corporate plugin pack definition.
type MeshPresetDef struct {
	Name           string   `json:"name"`
	Description    string   `json:"description"`
	DefaultEnabled bool     `json:"defaultEnabled"`
	Plugins        []string `json:"plugins"`
}

// MeshDoctorCheck represents a single diagnostic gate in `tl mesh doctor`.
type MeshDoctorCheck struct {
	Name        string `json:"name"`
	Status      string `json:"status"` // PASS, WARN, FAIL
	Detail      string `json:"detail"`
	Remediation string `json:"remediation,omitempty"`
}

// MeshInspector segregates read-only agent-mesh inspections (preset list, doctor, lockfile read).
type MeshInspector interface {
	ListPresets() []MeshPresetDef
	ResolvePresetPlugins(presetExpr string) ([]string, error)
	ReadLockfile(path string) (*MeshLockfile, error)
	RunDoctor(lockfilePath string) []MeshDoctorCheck
}

// MeshOperator extends inspection with mutating provisioning operations (init, sync, prune).
type MeshOperator interface {
	MeshInspector
	WriteLockfile(path string, lock *MeshLockfile) error
	SyncHarness(lock *MeshLockfile, scope string, sourceDir string, dryRun bool) ([]string, error)
	PruneOrphans(lock *MeshLockfile, scope string, dryRun bool) ([]string, error)
}

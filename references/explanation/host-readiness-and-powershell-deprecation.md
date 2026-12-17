# Host Readiness & PowerShell Deprecation

Architectural rationale for retiring all Windows PowerShell host scripts in `foundation/virtualization/` in favor of native Go Win32 Registry APIs in `foundation/extensions/gh-tl/domains/host/`.

---

## Why PowerShell Scripts Were Retired

1. **Execution Policy Friction**: Corporate Windows endpoints frequently block unsigned `.ps1` scripts via `Restricted` or `AllSigned` policies.
2. **Double-Bug Maintenance Drift**: Legacy `override-local-manifest.ps1` drifted from the repository layout and cleared the wrong registry value (`DistributionListUrl` instead of `DistributionListUrlAppend`).
3. **Unified 6-Gate Verification**: `extensions/gh-tl/domains/host/` provides deterministic, unit-tested Go commands (`gh tl host prepare [--local-manifest|--clear-override]` and `gh tl host verify`) covering all 6 readiness gates — including Gate 6 Cloudflare `cf` CLI collision detection — with strict non-zero exit codes on failure.

<context-hierarchy>
  <parent-context path="../AGENTS.md" description="Layer 1: Foundation Monorepo Root Agent Context Router" />
</context-hierarchy>

# Windows Host, Registry & Hypervisor Governance Agent Context (`virtualization/`)

Layer-2 bounded context router for `foundation/virtualization/`, governing Windows 11 host virtualization settings (`%UserProfile%\.wslconfig`), Windows Registry `ModernDistributions` catalog registration (`HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Lxss`), and workspace validation (`@tupynambalucas-dev/foundation-virtualization`).

## Verification Commands (Commands-First)

```bash
pnpm --filter @tupynambalucas-dev/foundation-virtualization lint
```

## Architectural Scope & Assets

- [`virtualization/package.json`](./package.json): Workspace manifest (`@tupynambalucas-dev/foundation-virtualization`) validating `.reg` catalog URL and `.wslconfig.example`.
- [`virtualization/registry/tupynambalucas-dev.reg`](./registry/tupynambalucas-dev.reg): Zero-script Windows Registry fragment registering `DistributionListUrlAppend` pointing to `tupynambalucas-dev/foundation`.
- [`virtualization/config/.wslconfig.example`](./config/.wslconfig.example): Authoritative hypervisor resource template (`memory=16GB`, `processors=8`, `swap=4GB`, `dnsTunneling=true` under `[wsl2]`, `sparseVhd=true`, `autoMemoryReclaim=gradual`).

_(Legacy PowerShell scripts were removed; local `file:///` manifest testing and overrides are handled natively by `gh tl host prepare --local-manifest <path>` and `gh tl host prepare --clear-override`.)_

## Host Safety Guardrails

1. **Non-Destructive `.wslconfig` Updates**: Always back up an existing `%UserProfile%\.wslconfig` to `%UserProfile%\.wslconfig.bak` prior to overwriting.
2. **Additive Catalog Registration**: Always use `DistributionListUrlAppend` (rather than `DistributionListUrl`) so corporate distributions append alongside Microsoft's official catalog.
3. **3-Layer Ceiling**: Do NOT create child `AGENTS.md` or `README.md` files inside `virtualization/config/` or `virtualization/registry/`.

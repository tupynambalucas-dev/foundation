<context-hierarchy>
  <parent src="../AGENTS.md" type="global-rules" />
</context-hierarchy>

# Windows Virtualization & Hypervisor Bounded Context Agent Context Router (`@tupynambalucas-dev/foundation-virtualization`)

Layer-2 context router for `foundation/virtualization/`, governing Windows 11 host virtualization settings (`%UserProfile%\.wslconfig`), Windows Registry `ModernDistributions` catalog registration (`HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Lxss`), and workspace validation.

## Verification Commands (Commands-First)

```bash
pnpm --filter @tupynambalucas-dev/foundation-virtualization lint
```

## Architectural Boundaries & Ubiquitous Language

- **Zero-Script Registry Governance**: Local `file:///` manifest testing and overrides are handled natively by `gh tl host prepare --local-manifest <path>` and `gh tl host prepare --clear-override`; legacy PowerShell scripts are permanently deprecated.
- **Hypervisor Bounds**: [`config/.wslconfig.example`](./config/.wslconfig.example) defines canonical memory/CPU/swap and networking limits (`memory=16GB`, `processors=8`, `swap=4GB`, `dnsTunneling=true`, `sparseVhd=true`, `autoMemoryReclaim=gradual`).

## Navigation Table

|  Layer  | Structural Unit         | Documentation / Source                                                 | Responsibility                                                |
| :-----: | :---------------------- | :--------------------------------------------------------------------- | :------------------------------------------------------------ |
|  **2**  | **Subsystem Docs**      | [`README.md`](./README.md)                                             | Host registry enrollment and `.wslconfig` tuning runbook.     |
| **Cfg** | **Package Manifest**    | [`package.json`](./package.json)                                       | Validates `.reg` catalog URL and `.wslconfig.example`.        |
| **Cfg** | **Registry Fragment**   | [`registry/tupynambalucas-dev.reg`](./registry/tupynambalucas-dev.reg) | Appends `DistributionListUrlAppend` pointing to `foundation`. |
| **Cfg** | **WSL Config Template** | [`config/.wslconfig.example`](./config/.wslconfig.example)             | Authoritative Windows 11 WSL2 hypervisor template.            |

## Operational & Security Guardrails

- **Non-Destructive `.wslconfig` Updates**: Always back up an existing `%UserProfile%\.wslconfig` to `%UserProfile%\.wslconfig.bak` prior to overwriting.
- **Additive Catalog Registration**: Always use `DistributionListUrlAppend` (never `DistributionListUrl`) so corporate distributions append alongside Microsoft's official catalog.
- **3-Layer Ceiling**: Never create child `AGENTS.md` or boilerplate `README.md` files inside `config/` or `registry/`.

## Architectural Plans & Dual-Storage Matrix

- Active plans reside under `../.agents/plans/{pending,backlog,completed,superseded}/` in `pt-BR` and stay mirrored in Dual-Storage.

## Required Skills

- **Governance**: `router-architect`, `readme-architect`.

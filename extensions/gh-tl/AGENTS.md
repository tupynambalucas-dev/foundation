<context-hierarchy>
  <parent src="../AGENTS.md" type="bounded-context-rules" />
  <parent src="../../AGENTS.md" type="monorepo-root-rules" />
</context-hierarchy>

# Developer CLI & GitHub Extension Module Agent Context (`gh-tl`)

Layer-3 context router for `foundation/extensions/gh-tl/`, governing the Go CLI application (`tl` standalone and `gh tl` GitHub CLI extension), its internal adapters, and its pnpm workspace manifest (`@tupynambalucas-dev/foundation-gh-tl`).

## Verification Commands (Commands-First)

```bash
go vet ./...
go test -race -v ./...
go build ./cmd/tl
```

## Unidirectional Feature-Sliced Architecture (DDD / FSD)

Dependencies inside `gh-tl/` flow strictly downward across three internal tiers:

1. **Entrypoint & Root Wiring (`cmd/`)**:
   - [`cmd/tl/main.go`](./cmd/tl/main.go): Binary entrypoint compiled by `go build ./cmd/tl`.
   - [`cmd/root.go`](./cmd/root.go): Root `cobra.Command` registrar combining all four domain slices.
2. **Feature Domains (`domains/*`)**:
   - [`domains/onboard/`](./domains/onboard/): Identity onboarding (`tl onboard`) and pre-flight readiness gates (`tl verify`).
   - [`domains/distro/`](./domains/distro/): WSL2 custom distribution catalog inspection and installation (`tl distro list|status|install`).
   - [`domains/host/`](./domains/host/): Windows host readiness governance (`tl host prepare [--local-manifest|--clear-override]` and `tl host verify` with 6 gates).
   - [`domains/mesh/`](./domains/mesh/): Multi-harness Agent Mesh lockfile, 18-plugin preset resolution, atomic staging, pruning, and doctor (`tl mesh init|sync|preset|doctor|prune`).
3. **Shared Internal Infrastructure (`internal/*`)**:
   - `contracts`: Segregated SOLID interfaces (`GitConfigReader`, `GitConfigMutator`, `WSLDistroInspector`, `WSLDistroOperator`, `MeshInspector`, `MeshOperator`).
   - `config`: SSOT organizational constants (`DefaultOrg`, `DefaultEmail`, `DefaultCatalogURL`) and Git config generators.
   - `git`, `github`, `ssh`, `wsl`, `mesh`, `ui`: Stateless adapters (strictly zero emojis).

## Architectural Guardrails

- **Strict Import Direction**: `internal/*` MUST NEVER import `domains/*` or `cmd/*`; `domains/*` MUST NEVER import sibling feature slices directly.
- **Testability (LSP / DIP)**: Domain commands accept interfaces from `internal/contracts/` and keep flags command-local (no mutable package-level flag globals).
- **Non-Zero Verification Exit Codes**: `tl host verify` and `tl mesh doctor` MUST return non-nil errors when required checks report `FAIL`.

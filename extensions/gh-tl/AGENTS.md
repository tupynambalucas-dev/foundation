<context-hierarchy>
  <parent src="../../AGENTS.md" type="global-rules" />
  <parent src="../AGENTS.md" type="bounded-context-rules" />
</context-hierarchy>

# Developer CLI & GitHub Extension Agent Context Router (`@tupynambalucas-dev/foundation-gh-tl`)

Layer-3 context router for `foundation/extensions/gh-tl/`, governing the Go CLI application (`tl` standalone and `gh tl` GitHub CLI extension), its internal adapters, and its pnpm workspace manifest.

## Verification Commands (Commands-First)

```bash
pnpm --filter @tupynambalucas-dev/foundation-gh-tl test
cd extensions/gh-tl && go vet ./... && go test -race -v ./...
cd extensions/gh-tl && go build ./cmd/tl
```

## Architectural Boundaries & Ubiquitous Language

- **Unidirectional Feature-Sliced Architecture (DDD / FSD)**: Dependencies flow strictly downward: `cmd/` -> `domains/*` -> `internal/*`.
- **Feature Domains (`domains/*`)**: `onboard/` (`tl onboard`, `tl verify`), `distro/` (`tl distro list|status|install`), `host/` (`tl host prepare|verify` with 6 readiness gates), and `mesh/` (`tl mesh init|sync|preset|doctor|prune`).
- **Internal Infrastructure (`internal/*`)**: `contracts/` (SOLID interfaces), `config/` (SSOT constants), and stateless adapters (`git`, `github`, `ssh`, `wsl`, `mesh`, `ui`).

## Navigation Table

|  Layer  | Structural Unit     | Documentation / Source               | Responsibility                                               |
| :-----: | :------------------ | :----------------------------------- | :----------------------------------------------------------- |
|  **3**  | **Package Docs**    | [`README.md`](./README.md)           | Command catalog, installation, and architecture guide.       |
| **Src** | **CLI Main**        | [`cmd/tl/main.go`](./cmd/tl/main.go) | Binary entrypoint compiled by `go build ./cmd/tl`.           |
| **Src** | **Root Command**    | [`cmd/root.go`](./cmd/root.go)       | Root `cobra.Command` registering all four domain slices.     |
| **Src** | **Feature Domains** | [`domains/`](./domains/)             | `onboard/`, `distro/`, `host/`, and `mesh/` vertical slices. |
| **Cfg** | **Go Module**       | [`go.mod`](./go.mod)                 | Sovereign Go module manifest.                                |

## Operational & Security Guardrails

- **Strict Import Direction**: `internal/*` MUST NEVER import `domains/*` or `cmd/*`; `domains/*` MUST NEVER import sibling feature slices directly.
- **Testability (LSP / DIP)**: Domain commands accept interfaces from `internal/contracts/` and keep flags command-local (no mutable package-level flag globals).
- **Non-Zero Verification Exit Codes**: `tl host verify` and `tl mesh doctor` MUST return non-nil errors when required checks report `FAIL`.

## Required Skills

- **Governance & Flow**: `router-architect`, `readme-architect`, `github-flow-operator`.

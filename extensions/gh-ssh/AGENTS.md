<context-hierarchy>
  <parent src="../../AGENTS.md" type="global-rules" />
  <parent src="../AGENTS.md" type="bounded-context-rules" />
</context-hierarchy>

# GitHub CLI SSH Extension Agent Context Router (`@tupynambalucas-dev/foundation-gh-ssh`)

Layer-3 context router for `foundation/extensions/gh-ssh/`, a sovereign Go `gh` CLI extension managing the `user/ssh/` key vault, `ssh-agent` connect/disconnect lifecycle, interactive Ed25519 key creation, and GitHub Authentication vs. Signing key registration.

## Verification Commands (Commands-First)

```bash
pnpm --filter @tupynambalucas-dev/foundation-gh-ssh test
cd extensions/gh-ssh && go vet ./... && go test -race -v ./...
cd extensions/gh-ssh && go build ./cmd/gh-ssh
```

## Architectural Boundaries & Ubiquitous Language

- **Cobra CLI Entrypoint (`cmd/gh-ssh/`)**: Exposes `gh ssh`, `gh ssh list`, `gh ssh connect`, and `gh ssh disconnect`.
- **Feature & Internal Layers**: `domains/menu/` renders the interactive terminal menu; `internal/vault/` discovers `user/ssh/` via Mani cascade and parses structured comments (`<name> | <target> | <scope>`); `internal/sshops/` wraps `ssh-keygen`, `ssh-add`, `ssh`, and `gh ssh-key add --type authentication|signing`; `internal/ui/` handles ANSI styling via `github.com/cli/go-gh/v2/pkg/term`.

## Navigation Table

|  Layer  | Structural Unit    | Documentation / Source         | Responsibility                                          |
| :-----: | :----------------- | :----------------------------- | :------------------------------------------------------ |
|  **3**  | **Package Docs**   | [`README.md`](./README.md)     | Installation, vault conventions, and command reference. |
| **Src** | **CLI Entrypoint** | [`cmd/gh-ssh/`](./cmd/gh-ssh/) | Cobra command wiring and binary entrypoint.             |
| **Cfg** | **Go Module**      | [`go.mod`](./go.mod)           | Sovereign Go module manifest and dependencies.          |

## Operational & Security Guardrails

- **Private Key Isolation**: Never print, cache, or transmit private key material outside `ssh-agent` IPC.
- **Explicit Key Type Separation**: Always distinguish `--type authentication` and `--type signing` when registering keys via `gh ssh-key add`.

## Required Skills

- **Governance & Flow**: `router-architect`, `readme-architect`, `github-flow-operator`.

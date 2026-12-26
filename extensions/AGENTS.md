<context-hierarchy>
  <parent src="../AGENTS.md" type="global-rules" />
</context-hierarchy>

# Developer CLI Extensions Bounded Context Agent Context Router (`foundation/extensions`)

Layer-2 context router for `foundation/extensions/`, housing sovereign Go developer CLI extensions (`gh-tl` and `gh-ssh`) distributed as GitHub CLI (`gh`) extensions and standalone binaries.

## Verification Commands (Commands-First)

```bash
cd extensions/gh-tl && go vet ./... && go test -race ./...
cd extensions/gh-ssh && go vet ./... && go test -race ./...
```

## Architectural Boundaries & Ubiquitous Language

- **Clean Root Invariant**: Each CLI extension owns an isolated `go.mod` and `go.sum` inside its Layer-3 package; never place a shared Go module at `extensions/` or repository root.
- **Sovereign Extensions**: `gh-tl` handles developer onboarding, WSL distribution lifecycle, Windows host readiness, and Agent Mesh sync; `gh-ssh` handles interactive SSH key vault operations and GitHub key registration.

## Navigation Table

| Layer | Structural Unit          | Context Router                           | Documentation                            | Responsibility                                                                |
| :---: | :----------------------- | :--------------------------------------- | :--------------------------------------- | :---------------------------------------------------------------------------- |
| **3** | **`gh-tl` (`gh-tl/`)**   | [`gh-tl/AGENTS.md`](./gh-tl/AGENTS.md)   | [`gh-tl/README.md`](./gh-tl/README.md)   | Multi-platform Go CLI (`tl` / `gh tl`): onboarding, WSL, host, and mesh.      |
| **3** | **`gh-ssh` (`gh-ssh/`)** | [`gh-ssh/AGENTS.md`](./gh-ssh/AGENTS.md) | [`gh-ssh/README.md`](./gh-ssh/README.md) | Interactive SSH key vault & GitHub authentication/signing key CLI (`gh ssh`). |

## Operational & Security Guardrails

- **Zero-Emoji CLI Output**: All terminal UI banners, status tables, and errors MUST use plain ASCII/ANSI formatting with zero Unicode emojis.
- **Secret Hygiene**: Never log private SSH keys, passphrases, or GitHub tokens to stdout/stderr.

## Architectural Plans & Dual-Storage Matrix

- Active plans reside under `../.agents/plans/{pending,backlog,completed,superseded}/` in `pt-BR` and stay mirrored in Dual-Storage.

## Required Skills

- **Governance & Releases**: `router-architect`, `readme-architect`, `github-flow-operator`.

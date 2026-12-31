# Developer CLI & GitHub Extension (`@tupynambalucas-dev/foundation-gh-tl`)

Multi-platform Go CLI (`tl` standalone and `gh tl` GitHub CLI extension) governing cryptographic SSH onboarding, Windows 11 host readiness, WSL2 custom distribution lifecycle, and multi-harness AI Agent Mesh synchronization.

---

## 1. Command Domains

| Domain                                            | Subcommands                                                              | Responsibility                                                                                                                                                              |
| :------------------------------------------------ | :----------------------------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`domains/onboard/`](./domains/onboard/README.md) | `tl onboard`, `tl verify`                                                | Ed25519 SSH key generation, GitHub API key registration, isolated `~/.gitconfig-tupynambalucas-dev`, and pre-flight verification.                                           |
| [`domains/host/`](./domains/host/README.md)       | `tl host prepare [--local-manifest\|--clear-override]`, `tl host verify` | Windows Registry `DistributionListUrlAppend` federation, `.wslconfig` deployment, terminal wallpaper staging, and 6 host readiness gates (including Gate 6 Cloudflare CLI). |
| [`domains/distro/`](./domains/distro/README.md)   | `tl distro list\|status\|install`                                        | Microsoft `ModernDistributions` catalog inspection, SHA-256 verification, and native `wsl.exe` installation.                                                                |
| [`domains/mesh/`](./domains/mesh/README.md)       | `tl mesh init\|sync\|preset\|doctor\|prune`                              | Deterministic `.agent-mesh.json` lockfiles, 18-plugin corporate packs, atomic multi-harness physical staging, and readiness diagnostics.                                    |

---

## 2. Architecture (`github.com/tupynambalucas-dev/foundation/extensions/gh-tl`)

```text
extensions/gh-tl/
├── cmd/tl/main.go              # Executable entrypoint
├── cmd/root.go                 # Cobra root registrar
├── domains/{onboard,host,distro,mesh}/ # Feature slices
└── internal/{config,contracts,git,github,mesh,ssh,ui,wsl}/ # Shared adapters
```

---

## 3. Installation & Development Scripts

### Install Precompiled Extension

```bash
gh extension install tupynambalucas-dev/gh-tl
gh extension upgrade tl
```

### Development Scripts

```bash
pnpm --filter @tupynambalucas-dev/foundation-gh-tl lint
pnpm --filter @tupynambalucas-dev/foundation-gh-tl test
pnpm --filter @tupynambalucas-dev/foundation-gh-tl build
```

---

## 4. Governance & Context

- [Extensions Subsystem README](../README.md)
- [CLI Context Router](./AGENTS.md)
- [CLI Reference Specification](../../references/reference/cli-command-specification.md)
- [License](../../LICENSE): Apache License 2.0

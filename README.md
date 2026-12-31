# Enterprise Foundation & Identity Monorepo (`@tupynambalucas-dev/foundation`)

Sovereign enterprise monorepo hosting WSL2 Distribution-as-Code (`.wsl` Modern Distributions on Ubuntu 26.04 LTS), the `tl` / `gh tl` Go Developer CLI extension, multi-provider machine identities (`github`, `gcloud`, `discord`, `meta`), the Cloudflare Workers Identity Portal (`identity-portal.tupynambalucas.dev`), Windows host virtualization governance, and developer environment standards.

---

## 1. Architecture Overview

`foundation` consolidates developer workstation provisioning, WSL2 operating system images, cryptographic machine identities, and edge identity services into a single pnpm/Turborepo monorepo governed by **Domain-Driven Design (DDD)**, **Feature-Sliced Design (FSD)**, **SOLID**, and **Clean Root** principles:

```mermaid
flowchart TD
    Root["Layer 1: foundation/ (pnpm@12.6.0 + Turborepo)"]

    Distros["Layer 2: distributions/<br/>base/, cluster/ & home/ (.wsl)"]
    Virt["Layer 2: virtualization/<br/>registry/ & .wslconfig"]
    Identity["Layer 2: identity/<br/>apps/, directory/ & portal/{core,web,api}"]
    Infra["Layer 2: infra/<br/>gcp/ (OpenTofu IaC)"]
    Ext["Layer 2: extensions/<br/>gh-tl/ & gh-ssh/ (Go CLIs)"]
    Env["Layer 2: environment/<br/>standards/ & ide/vscode/"]
    Refs["Layer 2: references/<br/>Diataxis Documentation Hub"]
    Upstreams["Layer 2: upstream/<br/>Read-Only Microsoft Mirrors"]

    Root --> Distros
    Root --> Virt
    Root --> Identity
    Root --> Infra
    Root --> Ext
    Root --> Env
    Root --> Refs
    Root --> Upstreams
```

```text
foundation/
├── .github/                    # Composite actions, CI, release.yml, deploy-portal.yml, app-lifecycle-sync.yml
├── distributions/              # Layer 2: WSL2 Distribution-as-Code (base/, cluster/, catalog/, shared/)
├── virtualization/             # Layer 2: Windows Host Registry federation & .wslconfig governance
├── identity/                   # Layer 2: Sovereign Machine Identities & Cloudflare Identity Portal
│   ├── apps/                   # Layer 3: Declarative 3-file SSOT catalog (github, gcloud, discord, meta)
│   ├── directory/              # Layer 3: Keyless OIDC GitHub Teams -> Cloud Identity Groups reconciler
│   └── portal/                 # Grouping folder for modular Cloudflare Identity Portal
│       ├── core/               # Layer 3: @tupynambalucas-dev/identity-core (Zod v4 + Compliance + Codegen)
│       ├── web/                # Layer 3: @tupynambalucas-dev/identity-portal-web (React 19 + Vite + FSD SSG)
│       └── api/                # Layer 3: @tupynambalucas-dev/identity-portal-api (Cloudflare Worker + Workflows)
├── infra/                      # Layer 2: Declarative Cloud Infrastructure IaC (OpenTofu + R2 state)
│   └── gcp/                    # Layer 3: GCP Org Landing Zone (7 DDD folders, projects, IAM, WIF OIDC)
├── extensions/                 # Layer 2: Developer CLI Extensions (gh-tl/ & gh-ssh/ Go modules)
├── environment/                # Layer 2: Editor standards & VS Code profiles (ide/vscode/)
├── references/                 # Layer 2: Diataxis technical documentation hub
├── package.json                # Root Monorepo Orchestrator (@tupynambalucas-dev/foundation)
├── pnpm-workspace.yaml         # pnpm workspaces & strict catalogs
├── turbo.json                  # Turborepo task pipeline configuration
├── AGENTS.md                   # Layer 1 AI agent context router
└── LICENSE                     # Apache License 2.0
```

---

## 2. Subsystems & Navigation

| Layer | Bounded Context / Workspace | Scope / Package                                 | Documentation                                                            | Agent Context                                                            | Responsibilities                                                                                                                   |
| :---: | :-------------------------- | :---------------------------------------------- | :----------------------------------------------------------------------- | :----------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------- |
| **2** | **`distributions/`**        | `@tupynambalucas-dev/foundation-distributions`  | [`distributions/README.md`](./distributions/README.md)                   | [`distributions/AGENTS.md`](./distributions/AGENTS.md)                   | Declarative WSL2 `.wsl` rootfs builds, `DistributionInfo.json` catalog, and shared OOBE/systemd scripts.                           |
| **3** | `distributions/base/`       | Sub-package                                     | [`distributions/base/README.md`](./distributions/base/README.md)         | [`distributions/base/AGENTS.md`](./distributions/base/AGENTS.md)         | `tupynambalucas-dev`: Ubuntu 26.04 LTS daily workstation with socket-activated Docker and `cf` CLI.                                |
| **3** | `distributions/cluster/`    | Sub-package                                     | [`distributions/cluster/README.md`](./distributions/cluster/README.md)   | [`distributions/cluster/AGENTS.md`](./distributions/cluster/AGENTS.md)   | `tupynambalucas-dev-cluster`: Ubuntu 26.04 LTS Kubernetes engine (`k3d`, `kubectl`, `helm`, `sysctl`).                             |
| **3** | `distributions/home/`       | Sub-package                                     | [`distributions/home/README.md`](./distributions/home/README.md)         | [`distributions/home/AGENTS.md`](./distributions/home/AGENTS.md)         | `antigravity-home`: Ubuntu 26.04 LTS isolated household Remote Control sandbox (`automount=false`, `interop=false`).               |
| **2** | **`virtualization/`**       | `@tupynambalucas-dev/foundation-virtualization` | [`virtualization/README.md`](./virtualization/README.md)                 | [`virtualization/AGENTS.md`](./virtualization/AGENTS.md)                 | Windows Registry catalog injection (`tupynambalucas-dev.reg`) and `.wslconfig.example` hypervisor bounds.                          |
| **2** | **`identity/`**             | Bounded Context                                 | [`identity/README.md`](./identity/README.md)                             | [`identity/AGENTS.md`](./identity/AGENTS.md)                             | Multi-provider app manifests (`github`, `gcloud`, `discord`, `meta`) and `identity-portal.tupynambalucas.dev`.                     |
| **3** | `identity/apps/`            | Declarative SSOT Catalog                        | [`identity/apps/README.md`](./identity/apps/README.md)                   | [`identity/apps/AGENTS.md`](./identity/apps/AGENTS.md)                   | 3-file declarative app specifications validated by Zod v4 (`app.config.ts`, `description.md`, `README.md`).                        |
| **3** | `identity/directory/`       | Declarative Reconciler                          | [`identity/directory/README.md`](./identity/directory/README.md)         | [`identity/directory/AGENTS.md`](./identity/directory/AGENTS.md)         | Keyless OIDC GitOps reconciler syncing GitHub Teams to Cloud Identity Free Groups.                                                 |
| **3** | `identity/core/`            | `@tupynambalucas-dev/identity-core`             | [`identity/core/README.md`](./identity/core/README.md)                   | [`identity/core/AGENTS.md`](./identity/core/AGENTS.md)                   | Zod v4 SSOT contracts, compliance documents (`/privacy`, `/terms`, `/data-deletion`), and generated app registry.                  |
| **3** | `identity/portal/web/`      | `@tupynambalucas-dev/identity-portal-web`       | [`identity/portal/web/README.md`](./identity/portal/web/README.md)       | [`identity/portal/web/AGENTS.md`](./identity/portal/web/AGENTS.md)       | React 19 + Vite + Tailwind FSD SSG/SPA with live `/api/apps/status` hydration across GitHub, Discord, and Meta.                    |
| **3** | `identity/portal/api/`      | `@tupynambalucas-dev/identity-portal-api`       | [`identity/portal/api/README.md`](./identity/portal/api/README.md)       | [`identity/portal/api/AGENTS.md`](./identity/portal/api/AGENTS.md)       | Cloudflare Worker (`tupynambalucas-identity-portal`), `PrGateEvaluatorWorkflow`, fail-closed Access Manifest Flow, and drift cron. |
| **2** | **`infra/`**                | Bounded Context                                 | [`infra/README.md`](./infra/README.md)                                   | [`infra/AGENTS.md`](./infra/AGENTS.md)                                   | Zero-cost OpenTofu cloud landing zones with Cloudflare R2 remote state and keyless OIDC.                                           |
| **3** | `infra/gcp/`                | OpenTofu IaC Root                               | [`infra/gcp/README.md`](./infra/gcp/README.md)                           | [`infra/gcp/AGENTS.md`](./infra/gcp/AGENTS.md)                           | GCP Org Landing Zone (`530268058180`): 7 DDD folders, core projects, group IAM bindings, and WIF OIDC.                             |
| **2** | **`extensions/`**           | Bounded Context                                 | [`extensions/README.md`](./extensions/README.md)                         | [`extensions/AGENTS.md`](./extensions/AGENTS.md)                         | Sovereign developer CLI extensions and workflow accelerators.                                                                      |
| **3** | `extensions/gh-tl/`         | `@tupynambalucas-dev/foundation-gh-tl`          | [`extensions/gh-tl/README.md`](./extensions/gh-tl/README.md)             | [`extensions/gh-tl/AGENTS.md`](./extensions/gh-tl/AGENTS.md)             | Multi-platform Go CLI (`gh tl` / `tl`): cryptographic onboarding, host readiness, WSL lifecycle, and Agent Mesh sync.              |
| **3** | `extensions/gh-ssh/`        | `@tupynambalucas-dev/foundation-gh-ssh`         | [`extensions/gh-ssh/README.md`](./extensions/gh-ssh/README.md)           | [`extensions/gh-ssh/AGENTS.md`](./extensions/gh-ssh/AGENTS.md)           | Interactive SSH key vault & GitHub authentication/signing key Go CLI extension (`gh ssh`).                                         |
| **2** | **`environment/`**          | `@tupynambalucas-dev/foundation-environment`    | [`environment/README.md`](./environment/README.md)                       | [`environment/AGENTS.md`](./environment/AGENTS.md)                       | Universal editor standards (`lf`, 2 spaces) and VS Code workspace profiles.                                                        |
| **3** | `environment/ide/vscode/`   | Sub-package                                     | [`environment/ide/vscode/README.md`](./environment/ide/vscode/README.md) | [`environment/ide/vscode/AGENTS.md`](./environment/ide/vscode/AGENTS.md) | Enterprise VS Code profiles and extension compatibility matrix.                                                                    |
| **2** | **`references/`**           | Documentation Hub                               | [`references/README.md`](./references/README.md)                         | [`references/AGENTS.md`](./references/AGENTS.md)                         | Diataxis-structured technical documentation hub (`tutorials/`, `how-to-guides/`, `reference/`, `explanation/`).                    |
| **2** | **`upstream/`**             | Upstream Mirrors                                | [`upstream/README.md`](./upstream/README.md)                             | [`upstream/AGENTS.md`](./upstream/AGENTS.md)                             | Read-only official Microsoft WSL and Windows Terminal mirrors (`upstream/mani.yaml`).                                              |

---

## 3. Environment & Secret Governance

1. **Zero-Disk-PEM Machine Identity Vaulting**: GitHub App RSA private keys are minted via the fail-closed Cloudflare Access Manifest Flow (`https://identity-portal.tupynambalucas.dev/api/github/provision`) and stored directly in Infisical Cloud (`/governance`, `/delivery`, `/protection`, `/workstation`). Ephemeral tokens are minted natively via `actions/create-github-app-token` in CI and Web Crypto inside Cloudflare Workflows.
2. **Zero-Key Duplication Across WSL2 & Windows Host**: WSL2 distributions bridge the Windows host's `~/.ssh` keys and `~/.gitconfig-tupynambalucas-dev` on first boot via OOBE provisioning with dynamic Windows drive resolution (`wslpath -u`).
3. **Cryptographic Onboarding (`gh tl onboard`)**: Generates deterministic Ed25519 SSH authentication/signing keys, configures `gpg.format = ssh`, and verifies workstation readiness (`gh tl verify`).

---

## 4. Getting Started

### Prerequisites

- Windows 11 Build 22621+ with WSL 2.4.4+ (for WSL2 distributions and virtualization).
- [GitHub CLI (`gh`)](https://cli.github.com/) authenticated via `gh auth login`.
- Node.js 22+, `pnpm` 12.6+, and Go 1.27+.

### Installation

```bash
pnpm install
pnpm build
pnpm test
```

---

## 5. Development & Pipeline Scripts

| Command                                  | Description                                                                       |
| :--------------------------------------- | :-------------------------------------------------------------------------------- |
| `pnpm build`                             | Builds `identity/portal/{core,web,api}` (with 15-page SSG) and Go `gh-tl` binary. |
| `pnpm typecheck`                         | Executes TypeScript project-reference typechecking across portal workspaces.      |
| `pnpm test`                              | Runs all Cloudflare Worker API tests (`node:test`) and Go CLI unit tests.         |
| `pnpm lint`                              | Executes domain validations (JSON/registry/`.wslconfig` checks and `go vet`).     |
| `pnpm format:check`                      | Verifies Prettier formatting compliance (`.prettierrc.json`, `lf`).               |
| `pnpm tl:build` / `pnpm tl:test`         | Builds and tests `@tupynambalucas-dev/foundation-gh-tl`.                          |
| `make go-lint` / `make go-test`          | Runs `golangci-lint` v2, `go vet`, and `go test -race` across `gh-tl` & `gh-ssh`. |
| `make distro-lint` / `make distro-build` | Validates JSON/ShellCheck and builds all 3 `.wsl` archives via Docker Buildx.     |
| `make release-snapshot`                  | Runs `goreleaser release --snapshot --clean` to verify cross-compiled binaries.   |
| `make upstream-overview`                 | Inspects cloned read-only Microsoft WSL/Terminal mirrors without `cd`.            |

---

## 6. Governance & Contributing Standards

- **Branching Model**: Single-Branch GitHub Flow on `main` using Conventional Commit branch prefixes (`feat/`, `fix/`, `docs/`, `chore/`, `refactor/`).
- **Cryptographic Signatures**: All Git commits and annotated tags MUST be signed with SSH: `git commit -S -m "..."`.
- **Conventional Commits**: Commit messages MUST adhere strictly to Conventional Commits v1.0.0 (`<type>(<scope>): <description>`).
- **Zero-Emoji & `en-US` Policy**: Zero emojis everywhere; repository code, configs, commits, and docs strictly in `en-US`.
- **Agent Context Router**: AI agents operating in this repository MUST read and comply with [`AGENTS.md`](./AGENTS.md).

---

## 7. License

Licensed under the Apache License, Version 2.0. See [Apache License 2.0](./LICENSE).

Copyright (c) 2026 tupynambalucas.dev.

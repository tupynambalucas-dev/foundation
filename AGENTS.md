# Foundation Bounded-Context Monorepo Agent Context Router

This document serves as the Layer-1 root context router for AI agents operating inside `tupynambalucas-dev/foundation`, the enterprise foundation monorepo hosting WSL2 custom distributions (`distributions/`), host virtualization governance (`virtualization/`), machine identities and Cloudflare Identity Portal (`identity/`), OpenTofu cloud landing zones (`infra/`), developer CLI extensions (`extensions/`), developer environment governance (`environment/`), and Diataxis documentation (`references/`).

When operating within the `org` umbrella workspace, also inherit root organizational policies from [`../AGENTS.md`](../AGENTS.md).

## Verification Commands (Commands-First)

```bash
# Workspace-wide TypeScript build, lint, typecheck, and test
pnpm build
pnpm typecheck
pnpm test

# Identity Portal, Directory Reconciler, GCP IaC & Go CLI scoped checks
pnpm --filter @tupynambalucas-dev/identity-core build
pnpm --filter @tupynambalucas-dev/identity-portal-web build
pnpm --filter @tupynambalucas-dev/identity-portal-api test
node --test identity/directory/sync-groups.test.mjs
cd extensions/gh-tl && go vet ./... && go test -race ./...
cd extensions/gh-ssh && go vet ./... && go test -race ./...
```

## Architectural Boundaries & Ubiquitous Language

- **Repository Slug**: `tupynambalucas-dev/foundation`
- **Monorepo Workspace Orchestrator**: Root [`package.json`](./package.json), [`pnpm-workspace.yaml`](./pnpm-workspace.yaml), and [`turbo.json`](./turbo.json) driving unified task pipelines (`build`, `lint`, `typecheck`, `test`).
- **Clean Root Invariant**: Go build manifests (`go.mod`, `go.sum`) reside strictly inside [`extensions/gh-tl/`](./extensions/gh-tl/go.mod) and [`extensions/gh-ssh/`](./extensions/gh-ssh/go.mod).
- **Root CLI Invocations**: `tl <command>` (standalone) or `gh tl <command>` (GitHub CLI precompiled extension).
- **Engineering Principles**:
  1. **DDD & Feature-Sliced Design (FSD)**: Strict Layer-2 separation across `distributions/`, `virtualization/`, `identity/`, `extensions/`, `environment/`, and `references/`.
  2. **SOLID Principles**: Narrow role-segregated interfaces, dependency injection for deterministic testing, and open/closed extensibility.
  3. **Single Source of Truth (SSOT)**: Authoritative WSL catalog in `distributions/catalog/DistributionInfo.json` and multi-provider declarative app manifests in `identity/apps/{github,gcloud,discord,meta}/`.
  4. **Strict Catalog Dependencies**: All workspace packages consume dependencies strictly via pnpm catalogs defined in [`pnpm-workspace.yaml`](./pnpm-workspace.yaml).

## Bounded Context Navigation (Layer 2 & Layer 3)

| Layer | Bounded Context / Package                      | Context Router                                                           | Documentation                                                            | Responsibility                                                                                                  |
| :---: | :--------------------------------------------- | :----------------------------------------------------------------------- | :----------------------------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------- |
| **1** | **Monorepo Root (`.`)**                        | [`AGENTS.md`](./AGENTS.md)                                               | [`README.md`](./README.md)                                               | Monorepo workspace orchestration (pnpm + Turbo), CI/CD pipelines, and cross-domain routing.                     |
| **2** | **WSL2 Distributions (`distributions/`)**      | [`distributions/AGENTS.md`](./distributions/AGENTS.md)                   | [`distributions/README.md`](./distributions/README.md)                   | Distribution-as-Code (`.wsl`) on Ubuntu 26.04 LTS, catalog manifest, and shared OOBE/systemd scripts.           |
| **3** | `distributions/base/`                          | [`distributions/base/AGENTS.md`](./distributions/base/AGENTS.md)         | [`distributions/base/README.md`](./distributions/base/README.md)         | `tupynambalucas-dev`: daily polyglot engineering rootfs with socket-activated Docker.                           |
| **3** | `distributions/cluster/`                       | [`distributions/cluster/AGENTS.md`](./distributions/cluster/AGENTS.md)   | [`distributions/cluster/README.md`](./distributions/cluster/README.md)   | `tupynambalucas-dev-cluster`: dedicated `k3d` Kubernetes engine with kernel `sysctl` tuning.                    |
| **3** | `distributions/home/`                          | [`distributions/home/AGENTS.md`](./distributions/home/AGENTS.md)         | [`distributions/home/README.md`](./distributions/home/README.md)         | `antigravity-home`: isolated household WSL2 sandbox (`automount=false`, `interop=false`) for Remote Control.    |
| **2** | **Windows Virtualization (`virtualization/`)** | [`virtualization/AGENTS.md`](./virtualization/AGENTS.md)                 | [`virtualization/README.md`](./virtualization/README.md)                 | Zero-script `.reg` catalog registration, `.wslconfig` template, and hypervisor memory bounds.                   |
| **2** | **Machine Identities & Portal (`identity/`)**  | [`identity/AGENTS.md`](./identity/AGENTS.md)                             | [`identity/README.md`](./identity/README.md)                             | Multi-provider app manifests (`github`, `gcloud`, `discord`, `meta`) and `identity-portal.tupynambalucas.dev`.  |
| **3** | `identity/apps/`                               | [`identity/apps/AGENTS.md`](./identity/apps/AGENTS.md)                   | [`identity/apps/README.md`](./identity/apps/README.md)                   | Schema-validated declarative SSOT catalog for GitHub, Google Cloud, Discord, and Meta apps.                     |
| **3** | `identity/directory/`                          | [`identity/directory/AGENTS.md`](./identity/directory/AGENTS.md)         | [`identity/directory/README.md`](./identity/directory/README.md)         | Keyless OIDC GitOps reconciler syncing GitHub Teams to Cloud Identity Free Groups.                              |
| **3** | `identity/core/`                               | [`identity/core/AGENTS.md`](./identity/core/AGENTS.md)                   | [`identity/core/README.md`](./identity/core/README.md)                   | Zod v4 SSOT contracts, compliance pages, and generated multi-provider app registry.                             |
| **3** | `identity/portal/web/`                         | [`identity/portal/web/AGENTS.md`](./identity/portal/web/AGENTS.md)       | [`identity/portal/web/README.md`](./identity/portal/web/README.md)       | React 19 + Vite + FSD SSG/SPA hydrated dynamically via `GET /api/apps/status`.                                  |
| **3** | `identity/portal/api/`                         | [`identity/portal/api/AGENTS.md`](./identity/portal/api/AGENTS.md)       | [`identity/portal/api/README.md`](./identity/portal/api/README.md)       | Cloudflare Worker, 7-Gate `PrGateEvaluatorWorkflow`, Drift & Discord Auto-Reconcile.                            |
| **2** | **Cloud Infrastructure IaC (`infra/`)**        | [`infra/AGENTS.md`](./infra/AGENTS.md)                                   | [`infra/README.md`](./infra/README.md)                                   | Zero-cost OpenTofu cloud landing zones with Cloudflare R2 state and keyless OIDC.                               |
| **3** | `infra/gcp/`                                   | [`infra/gcp/AGENTS.md`](./infra/gcp/AGENTS.md)                           | [`infra/gcp/README.md`](./infra/gcp/README.md)                           | OpenTofu GCP Org landing zone: 7 DDD folders, core projects, group IAM, and WIF OIDC.                           |
| **2** | **Developer CLI Extensions (`extensions/`)**   | [`extensions/AGENTS.md`](./extensions/AGENTS.md)                         | [`extensions/README.md`](./extensions/README.md)                         | Sovereign developer CLI extensions and workflow accelerators.                                                   |
| **3** | `extensions/gh-tl/`                            | [`extensions/gh-tl/AGENTS.md`](./extensions/gh-tl/AGENTS.md)             | [`extensions/gh-tl/README.md`](./extensions/gh-tl/README.md)             | Multi-platform Go CLI (`gh tl` / `tl`): cryptographic onboarding, host readiness, and WSL lifecycle.            |
| **3** | `extensions/gh-ssh/`                           | [`extensions/gh-ssh/AGENTS.md`](./extensions/gh-ssh/AGENTS.md)           | [`extensions/gh-ssh/README.md`](./extensions/gh-ssh/README.md)           | Interactive SSH key vault & GitHub authentication/signing key Go CLI extension (`gh ssh`).                      |
| **2** | **Developer Environment (`environment/`)**     | [`environment/AGENTS.md`](./environment/AGENTS.md)                       | [`environment/README.md`](./environment/README.md)                       | Universal editor standards, formatting specifications, and IDE configuration profiles.                          |
| **3** | `environment/ide/vscode/`                      | [`environment/ide/vscode/AGENTS.md`](./environment/ide/vscode/AGENTS.md) | [`environment/ide/vscode/README.md`](./environment/ide/vscode/README.md) | Enterprise VS Code profiles, extension compatibility matrices, and keybindings.                                 |
| **2** | **Documentation Hub (`references/`)**          | [`references/AGENTS.md`](./references/AGENTS.md)                         | [`references/README.md`](./references/README.md)                         | Diataxis-structured technical documentation hub (`tutorials/`, `how-to-guides/`, `reference/`, `explanation/`). |
| **2** | **Upstream Mirrors (`upstream/`)**             | [`upstream/AGENTS.md`](./upstream/AGENTS.md)                             | [`upstream/README.md`](./upstream/README.md)                             | Read-only official Microsoft WSL & Windows Terminal upstream mirrors (`upstream/mani.yaml`).                    |

## Operational & Security Guardrails

- **3-Layer Bounded Context Ceiling**: `AGENTS.md` routers are strictly capped at Layer 3. Intermediate grouping directories (`identity/portal/`, `environment/ide/`, `distributions/catalog/`, `distributions/shared/`, `references/*`), Layer-4+ leaf app folders (`identity/apps/<provider>/<slug>/`), and `.agents/plans/` MUST NOT declare `AGENTS.md` files.
- **Cryptographic Signatures**: All Git commits and annotated tags MUST be signed with SSH (`git commit -S -m "..."`).
- **Conventional Commits**: All commit messages MUST follow `<type>[optional (<scope>)][!]: <description>` (`<= 72` chars target).
- **Zero-Emoji & Language Policy**: Zero emojis everywhere; code, configs, commits, and repository docs strictly in `en-US`; `.agents/plans/` suites strictly in `pt-BR`.

## Architectural Plans & Dual-Storage Matrix

- **4-Folder Lifecycle Taxonomy**: Plans reside strictly inside `.agents/plans/{pending,backlog,completed,superseded}/<plan-slug>/` in `pt-BR`, mirrored identically in `<appDataDir>/brain/<conversation-id>/<plan-slug>/`.
- **Ignore & Index Triad**: `.agents/plans/` is ignored in [`.gitignore`](./.gitignore) and un-ignored in [`.ignore`](./.ignore) and [`.rgignore`](./.rgignore).

## Required Skills

- **Atelier (`@tupynambalucas-dev/plugin-atelier`)**: `plan-architect`, `router-architect`, `skill-architect`, `rule-architect`.
- **Identity (`@tupynambalucas-dev/plugin-identity`)**: `app-manifest-architect`, `identity-portal-dev`, `identity-pr-gates`, `github-app-operator`, `discord-app-operator`, `gcloud-app-operator`.
- **Cloudflare (`@tupynambalucas-dev/plugin-cloudflare`)**: `wrangler`, `workers-best-practices`, `cloudflare-one`.
- **GitHub (`@tupynambalucas-dev/plugin-github-*`)**: `readme-architect`, `readme-auditor`, `pnpm-workspace-architect`, `github-flow-operator`, `ci-workflow-architect`, `ci-run-debugger`.

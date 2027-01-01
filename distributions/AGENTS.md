<context-hierarchy>
  <parent src="../AGENTS.md" type="global-rules" />
</context-hierarchy>

# WSL2 Distribution-as-Code Bounded Context Agent Context Router (`@tupynambalucas-dev/foundation-distributions`)

Layer-2 context router for `foundation/distributions/`, governing declarative Docker Buildx Bake rootfs images (`docker-bake.hcl`), the shared `os-common` base image (`shared/Dockerfile`), the Microsoft WSL `ModernDistributions.tupynambalucas` catalog (`catalog/DistributionInfo.json`), Windows host hypervisor/registry templates (`host/`), OOBE provisioning scripts, Windows Terminal JSON fragments, and workspace validation.

## Verification Commands (Commands-First)

```bash
pnpm --filter @tupynambalucas-dev/foundation-distributions lint
docker buildx bake -f distributions/docker-bake.hcl --print
shellcheck distributions/shared/oobe-common.sh distributions/shared/systemd-mask.sh distributions/flavors/development/etc/wsl-share-projects.sh distributions/flavors/development/etc/oobe.sh distributions/flavors/cluster/etc/oobe.sh distributions/flavors/ai/etc/oobe.sh distributions/flavors/ai/etc/ai-add-user.sh
```

## Architectural Boundaries & Ubiquitous Language

- **Distribution Catalog SSOT**: [`catalog/DistributionInfo.json`](./catalog/DistributionInfo.json) groups all 3 distributions under a single Microsoft WSL flavor key (`ModernDistributions.tupynambalucas`) with `"Default": true` exclusively on `tupynambalucas-development`, enabling `wsl --install tupynambalucas` as default shortcut alongside explicit `tupynambalucas-{development,cluster,ai}` installation.
- **Unidirectional Shared Base (`shared/`)**: [`shared/Dockerfile`](./shared/Dockerfile) (`os-common`) installs Ubuntu 26.04 LTS core OS packages, `gh`, `docker-ce` (`docker.socket` enabled, `docker.service` disabled), `infisical`, [`shared/oobe-common.sh`](./shared/oobe-common.sh), and `shared/assets/monygang.png` — with zero Node/Go/dev toolchain and zero flavor branding. Both `flavors/development` and `flavors/cluster` inherit `os-common` in memory via [`docker-bake.hcl`](./docker-bake.hcl) (`contexts = { common = "target:os-common" }`). `flavors/ai` builds independently `FROM ubuntu:26.04`.
- **Windows Host Templates (`host/`)**: [`host/.wslconfig.example`](./host/.wslconfig.example) defines canonical WSL2 hypervisor bounds (`memory=16GB`, `processors=8`, `swap=4GB`, `dnsTunneling=true`, `sparseVhd=true`, `autoMemoryReclaim=gradual`); [`host/tupynambalucas-dev.reg`](./host/tupynambalucas-dev.reg) provides the additive `DistributionListUrlAppend` registry fallback alongside `gh tl host prepare`.
- **3-Layer Ceiling**: `catalog/`, `host/`, `shared/`, and the intermediate grouping folder `flavors/` are governed directly by this Layer-2 router; never create `AGENTS.md` or boilerplate `README.md` inside them.

## Navigation Table

|  Layer  | Structural Unit                                 | Context Router                                                     | Documentation                                                      | Responsibility                                                                       |
| :-----: | :---------------------------------------------- | :----------------------------------------------------------------- | :----------------------------------------------------------------- | :----------------------------------------------------------------------------------- |
|  **3**  | **Development Flavor (`flavors/development/`)** | [`flavors/development/AGENTS.md`](./flavors/development/AGENTS.md) | [`flavors/development/README.md`](./flavors/development/README.md) | `tupynambalucas-development.wsl` (Ubuntu 26.04 LTS daily polyglot workstation).      |
|  **3**  | **Cluster Flavor (`flavors/cluster/`)**         | [`flavors/cluster/AGENTS.md`](./flavors/cluster/AGENTS.md)         | [`flavors/cluster/README.md`](./flavors/cluster/README.md)         | `tupynambalucas-cluster.wsl` (Ubuntu 26.04 LTS lean `k3d` Kubernetes engine).        |
|  **3**  | **AI Sandbox Flavor (`flavors/ai/`)**           | [`flavors/ai/AGENTS.md`](./flavors/ai/AGENTS.md)                   | [`flavors/ai/README.md`](./flavors/ai/README.md)                   | `tupynambalucas-ai.wsl` (Ubuntu 26.04 LTS isolated multi-user AI runtime sandbox).   |
| **Cfg** | **Buildx Bake Graph (`docker-bake.hcl`)**       | -                                                                  | [`docker-bake.hcl`](./docker-bake.hcl)                             | Declarative multi-target Buildx Bake DAG (`os-common` -> `development` / `cluster`). |
| **Cfg** | **Package Manifest (`package.json`)**           | -                                                                  | [`package.json`](./package.json)                                   | Workspace lint across catalog, Terminal JSON, Bake file, `.reg`, and `.wslconfig`.   |

## Operational & Security Guardrails

- **Configuration Permissions**: `/etc/wsl.conf` and `/etc/wsl-distribution.conf` MUST be `root:root` (`0644`); `/etc/oobe.sh` and `/usr/lib/wsl/oobe-common.sh` MUST be `0755`.
- **Rootfs Hygiene**: Never include `/etc/resolv.conf`, `/boot/*` kernels, or `/etc/shadow` password hashes inside exported `.wsl` archives; always run `/tmp/systemd-mask.sh` during build.
- **RFC 8259 Terminal JSON & WSL Issue `#13323`**: Comments (`//`) and `"startingDirectory"` are strictly forbidden in `assets/terminal-profile.json` (WSL injects `--cd ~` automatically).

## Architectural Plans & Dual-Storage Matrix

- Active plans reside under `../.agents/plans/{pending,backlog,completed,superseded}/` in `pt-BR` and stay mirrored in Dual-Storage.

## Required Skills

- **Governance & CI**: `router-architect`, `readme-architect`, `ci-workflow-architect`.

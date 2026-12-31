<context-hierarchy>
  <parent src="../AGENTS.md" type="global-rules" />
</context-hierarchy>

# WSL2 Distribution-as-Code Bounded Context Agent Context Router (`@tupynambalucas-dev/foundation-distributions`)

Layer-2 context router for `foundation/distributions/`, governing declarative Docker Buildx rootfs images, the Microsoft WSL `ModernDistributions` catalog (`DistributionInfo.json`), Windows host hypervisor/registry templates (`host/`), OOBE provisioning scripts, Windows Terminal JSON fragments, and workspace validation.

## Verification Commands (Commands-First)

```bash
pnpm --filter @tupynambalucas-dev/foundation-distributions lint
shellcheck distributions/shared/oobe-common.sh distributions/shared/systemd-mask.sh distributions/shared/wsl-share-projects.sh distributions/base/etc/oobe.sh distributions/cluster/etc/oobe.sh distributions/home/etc/oobe.sh distributions/home/etc/home-add-user.sh
```

## Architectural Boundaries & Ubiquitous Language

- **Distribution Catalog SSOT**: [`catalog/DistributionInfo.json`](./catalog/DistributionInfo.json) points to `tupynambalucas-dev/foundation` releases.
- **Shared Provisioning Scripts**: [`shared/oobe-common.sh`](./shared/oobe-common.sh) handles first-boot user creation (`tupy`, `uid=1000`), `wslpath -u` translation, SSH/gitconfig bridging, and `monygang.png` staging; [`shared/wsl-share-projects.sh`](./shared/wsl-share-projects.sh) exposes `/home/tupy/projects` (`chmod 0700`, `1000:1000`) via `/mnt/wsl/projects`; [`shared/systemd-mask.sh`](./shared/systemd-mask.sh) masks conflicting systemd units for WSL 2.4.4+ / 3.0+.
- **Windows Host Templates (`host/`)**: [`host/.wslconfig.example`](./host/.wslconfig.example) defines canonical WSL2 hypervisor bounds (`memory=16GB`, `processors=8`, `swap=4GB`, `dnsTunneling=true`, `sparseVhd=true`, `autoMemoryReclaim=gradual`); [`host/tupynambalucas-dev.reg`](./host/tupynambalucas-dev.reg) provides the additive `DistributionListUrlAppend` registry fallback alongside `gh tl host prepare`.
- **3-Layer Ceiling**: `catalog/`, `host/`, and `shared/` are governed directly by this Layer-2 router; never create child `AGENTS.md` or boilerplate `README.md` inside them.

## Navigation Table

|  Layer  | Structural Unit                 | Context Router                             | Documentation                              | Responsibility                                                          |
| :-----: | :------------------------------ | :----------------------------------------- | :----------------------------------------- | :---------------------------------------------------------------------- |
|  **3**  | **Base Workstation (`base/`)**  | [`base/AGENTS.md`](./base/AGENTS.md)       | [`base/README.md`](./base/README.md)       | `tupynambalucas-dev.wsl` (Ubuntu 26.04 LTS daily workstation).          |
|  **3**  | **Cluster Engine (`cluster/`)** | [`cluster/AGENTS.md`](./cluster/AGENTS.md) | [`cluster/README.md`](./cluster/README.md) | `tupynambalucas-dev-cluster.wsl` (Ubuntu 26.04 LTS `k3d` engine).       |
|  **3**  | **Household Sandbox (`home/`)** | [`home/AGENTS.md`](./home/AGENTS.md)       | [`home/README.md`](./home/README.md)       | `antigravity-home.wsl` (Ubuntu 26.04 LTS isolated Remote Control).      |
| **Cfg** | **Package Manifest**            | -                                          | [`package.json`](./package.json)           | Workspace lint across catalog, Terminal JSON, `.reg`, and `.wslconfig`. |

## Operational & Security Guardrails

- **Configuration Permissions**: `/etc/wsl.conf` and `/etc/wsl-distribution.conf` MUST be `root:root` (`0644`); `/etc/oobe.sh` and `/usr/lib/wsl/oobe-common.sh` MUST be `0755`.
- **Rootfs Hygiene**: Never include `/etc/resolv.conf`, `/boot/*` kernels, or `/etc/shadow` password hashes inside exported `.wsl` archives; always run `/tmp/systemd-mask.sh` during build.
- **RFC 8259 Terminal JSON & WSL Issue `#13323`**: Comments (`//`) and `"startingDirectory"` are strictly forbidden in `assets/terminal-profile.json` (WSL injects `--cd ~` automatically).

## Architectural Plans & Dual-Storage Matrix

- Active plans reside under `../.agents/plans/{pending,backlog,completed,superseded}/` in `pt-BR` and stay mirrored in Dual-Storage.

## Required Skills

- **Governance & CI**: `router-architect`, `readme-architect`, `ci-workflow-architect`.

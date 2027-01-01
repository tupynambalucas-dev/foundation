<context-hierarchy>
  <parent src="../../../AGENTS.md" type="global-rules" />
  <parent src="../../AGENTS.md" type="bounded-context-rules" />
</context-hierarchy>

# Development Workstation Flavor Agent Context Router (`foundation/distributions/flavors/development`)

Layer-3 context router for `foundation/distributions/flavors/development/`, governing the `tupynambalucas-development` Ubuntu 26.04 LTS daily polyglot developer workstation distribution (`Default: true` under `ModernDistributions.tupynambalucas`).

## Verification Commands (Commands-First)

```bash
pnpm --filter @tupynambalucas-dev/foundation-distributions lint
shellcheck distributions/flavors/development/etc/oobe.sh distributions/flavors/development/etc/wsl-share-projects.sh
```

## Architectural Boundaries & Ubiquitous Language

- **Shared `os-common` Inheritance**: [`Dockerfile`](./Dockerfile) extends `FROM ${COMMON_IMAGE}` (`target:os-common` in `../../docker-bake.hcl`) with Node.js 22, `pnpm` 12, `cf` CLI, Go 1.27, `mani`, `task`, `lefthook`, `gfold`, `delta`, `lazygit`, `restic`, `rclone`, and `golangci-lint` v2.
- **OOBE, Bind-Mount & Systemd Wiring**: [`etc/wsl.conf`](./etc/wsl.conf) enables `systemd=true`, `command=/usr/local/bin/wsl-share-projects.sh`, and `hostname=tupynambalucas-development`; [`etc/wsl-share-projects.sh`](./etc/wsl-share-projects.sh) (owned exclusively by this flavor per SRP) exposes `/home/tupy/projects` (`chmod 0700`, `1000:1000`) via `/mnt/wsl/projects`; [`etc/oobe.sh`](./etc/oobe.sh) invokes `provision_developer_account "tupy" "1000" "1000" "true"` and enables `systemd` linger for persistent Antigravity Remote Control.
- **Terminal Fragment**: [`assets/terminal-profile.json`](./assets/terminal-profile.json) uses strict RFC 8259 JSON (`Vintage` scheme, `Ubuntu Mono` `12pt medium`, `monygang.png` at `0.35` opacity, `#00E5FF` cursor, `elevate: false`).

## Navigation Table

|   Layer   | Structural Unit       | Documentation / Source                                     | Responsibility                                                        |
| :-------: | :-------------------- | :--------------------------------------------------------- | :-------------------------------------------------------------------- |
|   **3**   | **Package Docs**      | [`README.md`](./README.md)                                 | Distribution build, installation, and workstation configuration.      |
| **Build** | **Rootfs Builder**    | [`Dockerfile`](./Dockerfile)                               | Extends `os-common` with polyglot dev toolchain (`FROM scratch`).     |
|  **Cfg**  | **WSL Config**        | [`etc/wsl-distribution.conf`](./etc/wsl-distribution.conf) | OOBE, Start Menu icon, and Windows Terminal fragment mapping.         |
|  **Ops**  | **OOBE & Bind-Mount** | [`etc/oobe.sh`](./etc/oobe.sh)                             | First-boot developer account provisioning & `/mnt/wsl/projects` bind. |

## Operational & Security Guardrails

- **Socket-Activated Docker (`docker.socket`)**: Inherited from `os-common` (`docker.service` disabled, `docker.socket` enabled) so daily coding sessions consume zero idle container daemon memory until `docker` is invoked.
- **No Secrets or Host Artifacts**: Never bake SSH private keys, `.env` files, or `/etc/resolv.conf` into the rootfs archive.

## Required Skills

- **Governance & CI**: `router-architect`, `readme-architect`, `ci-workflow-architect`.

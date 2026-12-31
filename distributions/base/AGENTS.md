<context-hierarchy>
  <parent src="../../AGENTS.md" type="global-rules" />
  <parent src="../AGENTS.md" type="bounded-context-rules" />
</context-hierarchy>

# Base Developer Workstation Distribution Agent Context Router (`foundation/distributions/base`)

Layer-3 context router for `foundation/distributions/base/`, governing the `tupynambalucas-dev` Ubuntu 26.04 LTS daily developer workstation distribution.

## Verification Commands (Commands-First)

```bash
pnpm --filter @tupynambalucas-dev/foundation-distributions lint
shellcheck distributions/base/etc/oobe.sh
```

## Architectural Boundaries & Ubiquitous Language

- **Base Image Inheritance Contract**: `distributions/cluster/Dockerfile` extends `tupynambalucas-dev-base:latest`; any core OS package or shared asset removed from [`Dockerfile`](./Dockerfile) affects `distributions/cluster` downstream.
- **OOBE & Systemd Wiring**: [`etc/wsl.conf`](./etc/wsl.conf) enables `systemd=true`, `command=/usr/local/bin/wsl-share-projects.sh`, and `hostname=tupynambalucas-dev`; [`etc/oobe.sh`](./etc/oobe.sh) invokes `provision_developer_account "tupy" "1000" "1000" "true"`, exposes `/mnt/wsl/projects` (`chmod 0700`), and enables `systemd` linger for persistent Antigravity Remote Control.
- **Terminal Fragment**: [`assets/terminal-profile.json`](./assets/terminal-profile.json) uses strict RFC 8259 JSON (`Vintage` scheme, `Ubuntu Mono` `12pt medium`, `monygang.png` at `0.35` opacity, `#00E5FF` cursor, `elevate: false`).

## Navigation Table

|   Layer   | Structural Unit    | Documentation / Source                                     | Responsibility                                                   |
| :-------: | :----------------- | :--------------------------------------------------------- | :--------------------------------------------------------------- |
|   **3**   | **Package Docs**   | [`README.md`](./README.md)                                 | Distribution build, installation, and workstation configuration. |
| **Build** | **Rootfs Builder** | [`Dockerfile`](./Dockerfile)                               | Multi-stage Ubuntu 26.04 LTS rootfs (`FROM scratch AS rootfs`).  |
|  **Cfg**  | **WSL Config**     | [`etc/wsl-distribution.conf`](./etc/wsl-distribution.conf) | OOBE, Start Menu icon, and Windows Terminal fragment mapping.    |
|  **Ops**  | **OOBE Script**    | [`etc/oobe.sh`](./etc/oobe.sh)                             | First-boot developer account provisioning entrypoint.            |

## Operational & Security Guardrails

- **Socket-Activated Docker (`docker.socket`)**: `docker.service` MUST remain disabled at boot (`systemctl disable docker.service && systemctl enable docker.socket`) so daily coding sessions consume zero idle container daemon memory until `docker` is invoked.
- **No Secrets or Host Artifacts**: Never bake SSH private keys, `.env` files, or `/etc/resolv.conf` into the rootfs archive.

## Required Skills

- **Governance & CI**: `router-architect`, `readme-architect`, `ci-workflow-architect`.

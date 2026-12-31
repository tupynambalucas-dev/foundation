<context-hierarchy>
  <parent src="../../AGENTS.md" type="global-rules" />
  <parent src="../AGENTS.md" type="bounded-context-rules" />
</context-hierarchy>

# Isolated Household Remote Control Distribution Agent Context Router (`foundation/distributions/home`)

Layer-3 context router for `foundation/distributions/home/`, governing the standalone `antigravity-home` Ubuntu 26.04 LTS sandbox distribution for multi-user household Antigravity Remote Control.

## Verification Commands (Commands-First)

```bash
pnpm --filter @tupynambalucas-dev/foundation-distributions lint
shellcheck distributions/home/etc/oobe.sh distributions/home/etc/home-add-user.sh
```

## Architectural Boundaries & Ubiquitous Language

- **Zero Corporate Inheritance**: [`Dockerfile`](./Dockerfile) builds directly `FROM ubuntu:26.04` (NEVER from `tupynambalucas-dev-base:latest`), ensuring zero corporate CLIs (`infisical`, `cf`, `gh`, `docker`, `mani`) or developer credentials exist in the image.
- **Strict Host & Cross-Distro Isolation**: [`etc/wsl.conf`](./etc/wsl.conf) disables `[automount]` (`enabled=false`) and `[interop]` (`enabled=false`, `appendWindowsPath=false`). [`etc/oobe.sh`](./etc/oobe.sh) reserves `uid=1000` exclusively for local admin `homeadmin` without Windows bridging.
- **Unprivileged Household Users (`UID >= 2001`)**: [`etc/home-add-user.sh`](./etc/home-add-user.sh) (`/usr/local/bin/home-add-user`) creates household members at `UID >= 2001`, outside `sudo`, with `0700` homes, `systemd` linger, and per-user `agy` CLI—ensuring `Permission denied` against `/mnt/wsl/projects` (`chmod 0700`, `1000:1000`).
- **Terminal Fragment**: [`assets/terminal-profile.json`](./assets/terminal-profile.json) uses strict RFC 8259 JSON with NO `backgroundImage` and NO `startingDirectory` (since `automount=false` and `interop=false` prevent Windows wallpaper staging).

## Navigation Table

|   Layer   | Structural Unit      | Documentation / Source                           | Responsibility                                                         |
| :-------: | :------------------- | :----------------------------------------------- | :--------------------------------------------------------------------- |
|   **3**   | **Package Docs**     | [`README.md`](./README.md)                       | Sandbox isolation contract, user onboarding, and WSL2 keepalive.       |
| **Build** | **Rootfs Builder**   | [`Dockerfile`](./Dockerfile)                     | Standalone Ubuntu 26.04 LTS sandbox rootfs (`FROM scratch AS rootfs`). |
|  **Cfg**  | **WSL Config**       | [`etc/wsl.conf`](./etc/wsl.conf)                 | Enforces `systemd=true`, `automount=false`, `interop=false`.           |
|  **Ops**  | **User Provisioner** | [`etc/home-add-user.sh`](./etc/home-add-user.sh) | Creates `uid >= 2001` non-sudo household accounts with `agy` CLI.      |

## Operational & Security Guardrails

- **Never Grant `sudo` or `uid=1000` to Household Users**: Preserves boundary against `/mnt/wsl/projects` shared between `tupynambalucas-dev` and `tupynambalucas-dev-cluster`.
- **WSL2 Keepalive Requirement**: `systemd` user services do not keep an idle WSL2 distro alive on their own; host startup requires `wsl.exe -d antigravity-home -u homeadmin --exec /usr/bin/sleep infinity`.

## Required Skills

- **Governance & CI**: `router-architect`, `readme-architect`, `ci-workflow-architect`.

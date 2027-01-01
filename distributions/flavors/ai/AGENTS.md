<context-hierarchy>
  <parent src="../../../AGENTS.md" type="global-rules" />
  <parent src="../../AGENTS.md" type="bounded-context-rules" />
</context-hierarchy>

# Isolated AI Sandbox Flavor Agent Context Router (`foundation/distributions/flavors/ai`)

Layer-3 context router for `foundation/distributions/flavors/ai/`, governing the standalone `tupynambalucas-ai` Ubuntu 26.04 LTS sandbox distribution for multi-user AI runtimes and isolated Antigravity Remote Control.

## Verification Commands (Commands-First)

```bash
pnpm --filter @tupynambalucas-dev/foundation-distributions lint
shellcheck distributions/flavors/ai/etc/oobe.sh distributions/flavors/ai/etc/ai-add-user.sh
```

## Architectural Boundaries & Ubiquitous Language

- **Zero Corporate Inheritance**: [`Dockerfile`](./Dockerfile) builds directly `FROM ubuntu:26.04` (NEVER from `os-common`), ensuring zero corporate CLIs (`infisical`, `cf`, `gh`, `docker`, `mani`) or developer credentials exist in the image.
- **Strict Host & Cross-Distro Isolation**: [`etc/wsl.conf`](./etc/wsl.conf) disables `[automount]` (`enabled=false`) and `[interop]` (`enabled=false`, `appendWindowsPath=false`). [`etc/oobe.sh`](./etc/oobe.sh) reserves `uid=1000` exclusively for local admin `aiadmin` without Windows bridging.
- **Unprivileged AI Users (`UID >= 2001`)**: [`etc/ai-add-user.sh`](./etc/ai-add-user.sh) (`/usr/local/bin/ai-add-user`) creates isolated users at `UID >= 2001`, outside `sudo`, with `0700` homes, `systemd` linger, and per-user `agy` CLI—ensuring `Permission denied` against `/mnt/wsl/projects` (`chmod 0700`, `1000:1000`).
- **Terminal Fragment**: [`assets/terminal-profile.json`](./assets/terminal-profile.json) uses strict RFC 8259 JSON with NO `backgroundImage` and NO `startingDirectory` (since `automount=false` and `interop=false` prevent Windows wallpaper staging).

## Navigation Table

|   Layer   | Structural Unit      | Documentation / Source                       | Responsibility                                                         |
| :-------: | :------------------- | :------------------------------------------- | :--------------------------------------------------------------------- |
|   **3**   | **Package Docs**     | [`README.md`](./README.md)                   | Sandbox isolation contract, user onboarding, and WSL2 keepalive.       |
| **Build** | **Rootfs Builder**   | [`Dockerfile`](./Dockerfile)                 | Standalone Ubuntu 26.04 LTS sandbox rootfs (`FROM scratch AS rootfs`). |
|  **Cfg**  | **WSL Config**       | [`etc/wsl.conf`](./etc/wsl.conf)             | Enforces `systemd=true`, `automount=false`, `interop=false`.           |
|  **Ops**  | **User Provisioner** | [`etc/ai-add-user.sh`](./etc/ai-add-user.sh) | Creates `uid >= 2001` non-sudo isolated AI accounts with `agy` CLI.    |

## Operational & Security Guardrails

- **Never Grant `sudo` or `uid=1000` to Sandbox Users**: Preserves boundary against `/mnt/wsl/projects` shared between `tupynambalucas-development` and `tupynambalucas-cluster`.
- **WSL2 Keepalive Requirement**: `systemd` user services do not keep an idle WSL2 distro alive on their own; host startup requires `wsl.exe -d tupynambalucas-ai -u aiadmin --exec /usr/bin/sleep infinity`.

## Required Skills

- **Governance & CI**: `router-architect`, `readme-architect`, `ci-workflow-architect`.

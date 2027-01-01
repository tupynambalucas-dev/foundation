<context-hierarchy>
  <parent src="../../../AGENTS.md" type="global-rules" />
  <parent src="../../AGENTS.md" type="bounded-context-rules" />
</context-hierarchy>

# Cluster Kubernetes Engine Flavor Agent Context Router (`foundation/distributions/flavors/cluster`)

Layer-3 context router for `foundation/distributions/flavors/cluster/`, governing the lean `tupynambalucas-cluster` Ubuntu 26.04 LTS distribution dedicated to running local `k3d` Kubernetes topologies (`k3d-hub` and `k3d-corporate`).

## Verification Commands (Commands-First)

```bash
pnpm --filter @tupynambalucas-dev/foundation-distributions lint
shellcheck distributions/flavors/cluster/etc/oobe.sh
```

## Architectural Boundaries & Ubiquitous Language

- **Shared `os-common` Inheritance (Zero Dev Bloat)**: [`Dockerfile`](./Dockerfile) extends `FROM ${COMMON_IMAGE}` (`target:os-common` in `../../docker-bake.hcl`) — NEVER from `development` — adding only `kubectl`, `k3d`, `helm`, `skaffold`, `kubeseal`, networking prerequisites, and always-on container daemons.
- **Kernel Limits**: [`etc/sysctl.d/99-kubernetes.conf`](./etc/sysctl.d/99-kubernetes.conf) configures `fs.inotify.max_user_watches=1048576`, `vm.max_map_count=262144`, and `net.ipv4.ip_forward=1`.
- **Terminal Fragment**: [`assets/terminal-profile.json`](./assets/terminal-profile.json) uses the elevated `tupynambalucas.dev [cluster]` Windows Terminal profile (`Vintage` scheme, `monygang.png` at `0.45` opacity, `Ubuntu Mono` `12pt medium`, `#FE00FF` cursor, `elevate: true`).

## Navigation Table

|   Layer   | Structural Unit    | Documentation / Source                                                 | Responsibility                                               |
| :-------: | :----------------- | :--------------------------------------------------------------------- | :----------------------------------------------------------- |
|   **3**   | **Package Docs**   | [`README.md`](./README.md)                                             | Cluster distribution architecture, kernel tuning, and setup. |
| **Build** | **Rootfs Builder** | [`Dockerfile`](./Dockerfile)                                           | Extends `os-common` with lean Kubernetes toolchain.          |
|  **Cfg**  | **Kernel Sysctl**  | [`etc/sysctl.d/99-kubernetes.conf`](./etc/sysctl.d/99-kubernetes.conf) | Multi-node `k3d` inotify, memory map, and forwarding limits. |
|  **Cfg**  | **WSL Config**     | [`etc/wsl-distribution.conf`](./etc/wsl-distribution.conf)             | `tupynambalucas-cluster` identity, icon, and Terminal setup. |

## Operational & Security Guardrails

- **Always-On Container Daemons**: Unlike `flavors/development`, `Dockerfile` MUST keep `docker.service` and `containerd.service` enabled so `k3d` nodes and local registries recover automatically on boot.
- **Kernel Tuning Preservation**: Never lower `inotify` or `vm.max_map_count` values in `etc/sysctl.d/99-kubernetes.conf`; they prevent `Too many open files` failures across simultaneous `k3d-hub` and `k3d-corporate` pods.

## Required Skills

- **Governance & CI**: `router-architect`, `readme-architect`, `ci-workflow-architect`.

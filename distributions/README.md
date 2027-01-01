# WSL2 Distribution-as-Code Subsystem (`distributions/`)

Layer-2 Bounded Context defining declarative, reproducible WSL2 Linux distributions (`.wsl` Modern Distributions on Ubuntu 26.04 LTS) orchestrated via Docker Buildx Bake (`docker-bake.hcl`, `FROM scratch AS rootfs`) and distributed through GitHub Releases and the native Windows `ModernDistributions.tupynambalucas` catalog.

---

## 1. Distribution Matrix (`ModernDistributions.tupynambalucas`)

| Distribution Name                | Default | Layer-3 Flavor                                            | Base Stage                | Docker Engine Mode                                      | Primary Workload                                                                                                                                                                                | Windows Terminal Visual Profile                                                                                                                       |
| :------------------------------- | :-----: | :-------------------------------------------------------- | :------------------------ | :------------------------------------------------------ | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`tupynambalucas-development`** | `true`  | [`flavors/development/`](./flavors/development/README.md) | `target:os-common`        | `docker.socket` (On-demand, 0 MB idle RAM)              | Polyglot software engineering (`node` 22, `pnpm` 12, `go` 1.27, `gh`, `mani` 0.36, `infisical`, `cf`, `lefthook`, `gfold`, `delta`, `lazygit`, `rsync`, `restic`, `rclone`, `golangci-lint` v2) | `Vintage` + `monygang.png` (`0.35` opacity), `tupynambalucas-development.ico`, cyan vintage cursor (`#00E5FF`), `elevate: false`                      |
| **`tupynambalucas-cluster`**     | `false` | [`flavors/cluster/`](./flavors/cluster/README.md)         | `target:os-common` (lean) | `docker.service` + `containerd.service` (Always active) | Lean dual `k3d` Kubernetes clusters (`k3d-hub` & `k3d-corporate`), `kubectl`, `helm`, `skaffold`, `kubeseal` (zero Node/Go dev bloat)                                                           | Exact `Admin` profile: `Vintage` + `monygang.png` (`0.45` opacity), `tupynambalucas-cluster.ico`, magenta vintage cursor (`#FE00FF`), `elevate: true` |
| **`tupynambalucas-ai`**          | `false` | [`flavors/ai/`](./flavors/ai/README.md)                   | `ubuntu:26.04` (isolated) | None (zero corporate tooling)                           | Isolated multi-user AI runtime & Antigravity Remote Control sandbox (`automount=false`, `interop=false`, `uid >= 2001` without `sudo`)                                                          | `Campbell` dark slate (`#0F172A`), `tupynambalucas-ai.ico`, sky-blue bar cursor (`#38BDF8`), no wallpaper, `elevate: false`                           |

---

## 2. Subsystem Directory Layout

```text
distributions/
├── docker-bake.hcl                     # Declarative Docker Buildx Bake DAG (os-common -> development, cluster; ai)
├── package.json                        # Workspace package manifest (catalog, Terminal JSON, Bake, .reg, .wslconfig lint)
├── catalog/
│   └── DistributionInfo.json           # Authoritative Microsoft WSL ModernDistributions.tupynambalucas manifest
├── host/
│   ├── .wslconfig.example              # Authoritative Windows 11 WSL2 hypervisor bounds (16GB, 8 cores, sparseVhd)
│   └── tupynambalucas-dev.reg          # Additive DistributionListUrlAppend registry entry (manual fallback)
├── shared/
│   ├── Dockerfile                      # Shared os-common target (Ubuntu 26.04 + Docker + gh + infisical + OOBE lib)
│   ├── assets/
│   │   └── monygang.png                # Shared Windows Terminal background wallpaper (development & cluster)
│   ├── oobe-common.sh                  # Shared OOBE user/SSH/Git & Terminal media provisioning
│   └── systemd-mask.sh                 # Mandatory WSL systemd unit masking script (all 3 flavors)
└── flavors/                            # Intermediate grouping folder (no AGENTS.md — 3-Layer ceiling)
    ├── development/                    # Layer 3: tupynambalucas-development (includes etc/wsl-share-projects.sh)
    ├── cluster/                        # Layer 3: tupynambalucas-cluster (lean k3d engine)
    └── ai/                             # Layer 3: tupynambalucas-ai (isolated AI runtime sandbox)
```

---

## 3. Building `.wsl` Archives Locally & in CI

```bash
# Validate catalog, Terminal JSON fragments, Bake graph, and ShellCheck scripts
task distro:lint

# Build all 3 .wsl archives via Docker Buildx Bake (Linux / WSL2)
task distro:build
```

---

## 4. Navigation

- [Foundation Monorepo Root (`../README.md`)](../README.md)
- [Development Flavor (`./flavors/development/README.md`)](./flavors/development/README.md)
- [Cluster Flavor (`./flavors/cluster/README.md`)](./flavors/cluster/README.md)
- [AI Sandbox Flavor (`./flavors/ai/README.md`)](./flavors/ai/README.md)
- [Developer Toolchain & CLI (`../extensions/README.md`)](../extensions/README.md)
- [Documentation Hub (`../references/README.md`)](../references/README.md)

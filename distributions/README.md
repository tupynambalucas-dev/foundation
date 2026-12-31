# WSL2 Distribution-as-Code Subsystem (`distributions/`)

Layer-2 Bounded Context defining declarative, reproducible WSL2 Linux distributions (`.wsl` Modern Distributions on Ubuntu 26.04 LTS) built with Docker Buildx (`FROM scratch AS rootfs`) and distributed via GitHub Releases and the native Windows `ModernDistributions` catalog.

---

## 1. Distribution Matrix

| Distribution Name                | Layer-3 Package                                 | Base OS                      | Docker Engine Mode                                      | Primary Workload                                                                                                                                                                                | Windows Terminal Visual Profile                                                                                                                           |
| :------------------------------- | :---------------------------------------------- | :--------------------------- | :------------------------------------------------------ | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`tupynambalucas-dev`**         | [`distributions/base/`](./base/README.md)       | Ubuntu 26.04 LTS             | `docker.socket` (On-demand, 0 MB idle RAM)              | Polyglot software engineering (`node` 22, `pnpm` 12, `go` 1.27, `gh`, `mani` 0.36, `infisical`, `cf`, `lefthook`, `gfold`, `delta`, `lazygit`, `rsync`, `restic`, `rclone`, `golangci-lint` v2) | `Vintage` + `monygang.png` (`0.35` opacity), `tupynambalucas-dev.ico`, cyan vintage cursor (`#00E5FF`), `elevate: false`                                  |
| **`tupynambalucas-dev-cluster`** | [`distributions/cluster/`](./cluster/README.md) | Extends `tupynambalucas-dev` | `docker.service` + `containerd.service` (Always active) | Dual `k3d` Kubernetes clusters (`k3d-hub` & `k3d-corporate`), `kubectl`, `helm`, `skaffold`, `kubeseal`                                                                                         | Exact `Admin` profile: `Vintage` + `monygang.png` (`0.45` opacity), `tupynambalucas-dev-cluster.ico`, magenta vintage cursor (`#FE00FF`), `elevate: true` |
| **`antigravity-home`**           | [`distributions/home/`](./home/README.md)       | Ubuntu 26.04 LTS (isolated)  | None (zero corporate tooling)                           | Isolated multi-user household Antigravity Remote Control (`automount=false`, `interop=false`, `uid >= 2001` without `sudo`)                                                                     | `Campbell` dark slate (`#0F172A`), `antigravity-home.ico`, sky-blue bar cursor (`#38BDF8`), no wallpaper, `elevate: false`                                |

---

## 2. Subsystem Directory Layout

```text
distributions/
├── package.json                        # Workspace package manifest (JSON lint across all 3 distros)
├── catalog/
│   └── DistributionInfo.json           # Authoritative Microsoft WSL ModernDistributions manifest
├── host/
│   ├── .wslconfig.example              # Authoritative Windows 11 WSL2 hypervisor bounds (16GB, 8 cores, sparseVhd)
│   └── tupynambalucas-dev.reg          # Additive DistributionListUrlAppend registry entry (manual fallback)
├── shared/
│   ├── assets/
│   │   └── monygang.png                # Shared Windows Terminal background wallpaper (base & cluster)
│   ├── oobe-common.sh                  # Shared OOBE user/SSH/Git & Terminal media provisioning
│   ├── systemd-mask.sh                 # Mandatory WSL systemd unit masking script
│   └── wsl-share-projects.sh           # Boot bind-mount (/home/tupy/projects -> /mnt/wsl/projects, chmod 0700)
├── base/                               # Layer 3: tupynambalucas-dev
│   ├── README.md
│   └── AGENTS.md
├── cluster/                            # Layer 3: tupynambalucas-dev-cluster
│   ├── README.md
│   └── AGENTS.md
└── home/                               # Layer 3: antigravity-home
    ├── README.md
    └── AGENTS.md
```

---

## 3. Building `.wsl` Archives in CI / Cloud

```bash
# Run via root Taskfile.yml (or individual docker buildx commands)
task distro:lint
task distro:build
```

---

## 4. Navigation

- [Foundation Monorepo Root (`../README.md`)](../README.md)
- [Base Developer Distribution (`./base/README.md`)](./base/README.md)
- [Cluster Kubernetes Distribution (`./cluster/README.md`)](./cluster/README.md)
- [Household Remote Control Distribution (`./home/README.md`)](./home/README.md)
- [Developer Toolchain & CLI (`../extensions/README.md`)](../extensions/README.md)
- [Documentation Hub (`../references/README.md`)](../references/README.md)

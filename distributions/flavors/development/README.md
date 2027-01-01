# Development Workstation Distribution (`tupynambalucas-development`)

Layer-3 WSL2 distribution flavor defining `tupynambalucas-development.wsl` (Ubuntu 26.04 LTS), the default daily polyglot software engineering workstation under `ModernDistributions.tupynambalucas`.

---

## 1. Architecture & Toolchain

Built via [`docker-bake.hcl`](../../docker-bake.hcl) extending `target:os-common` (`distributions/shared/Dockerfile`):

- **Inherited from `os-common`**: Ubuntu 26.04 LTS, `systemd`, `zsh`, `git`, `rsync`, `gh`, `infisical`, `docker-ce` (`docker.socket` on-demand activation), `oobe-common.sh`, and `monygang.png`.
- **Development Layer (`Dockerfile`)**: Node.js 22 LTS, `pnpm` 12, official Cloudflare CLI (`cf`), Go 1.27, `mani`, `task`, `lefthook`, `gfold`, `delta`, `lazygit`, `restic`, `rclone`, and `golangci-lint` v2.
- **Workspace Sharing**: [`etc/wsl-share-projects.sh`](./etc/wsl-share-projects.sh) exposes `/home/tupy/projects` (`chmod 0700`, `1000:1000`) via `/mnt/wsl/projects` for zero-copy access from `tupynambalucas-cluster`.

---

## 2. Installation

```powershell
# Default shortcut (installs tupynambalucas-development because Default=true)
gh tl distro install tupynambalucas

# Or explicit installation
gh tl distro install tupynambalucas-development
```

---

## 3. Navigation

- [Distributions Subsystem (`../../README.md`)](../../README.md)
- [Cluster Flavor (`../cluster/README.md`)](../cluster/README.md)
- [AI Sandbox Flavor (`../ai/README.md`)](../ai/README.md)

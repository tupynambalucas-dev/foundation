# Cluster Kubernetes Engine Distribution (`tupynambalucas-cluster`)

Layer-3 WSL2 distribution flavor defining `tupynambalucas-cluster.wsl` (Ubuntu 26.04 LTS), a lean Kubernetes engine built directly from `os-common` without Node.js/Go developer toolchain bloat.

---

## 1. Architecture & Toolchain

Built via [`docker-bake.hcl`](../../docker-bake.hcl) extending `target:os-common` (`distributions/shared/Dockerfile`):

- **Inherited from `os-common`**: Ubuntu 26.04 LTS, `systemd`, `zsh`, `git`, `gh`, `infisical`, `docker-ce`/`containerd`, `oobe-common.sh`, and `monygang.png`.
- **Cluster Layer (`Dockerfile`)**: Always-on `docker.service` + `containerd.service`, networking prerequisites (`conntrack`, `iptables`, `socat`), `kubectl`, `k3d`, `helm`, `skaffold`, `kubeseal`, and [`etc/sysctl.d/99-kubernetes.conf`](./etc/sysctl.d/99-kubernetes.conf).
- **Zero-Copy Workspace**: [`etc/oobe.sh`](./etc/oobe.sh) symlinks `/home/tupy/projects` -> `/mnt/wsl/projects` exposed by `tupynambalucas-development`.

---

## 2. Installation

```powershell
gh tl distro install tupynambalucas-cluster
```

---

## 3. Navigation

- [Distributions Subsystem (`../../README.md`)](../../README.md)
- [Development Flavor (`../development/README.md`)](../development/README.md)
- [AI Sandbox Flavor (`../ai/README.md`)](../ai/README.md)

# Isolated Household Remote Control Distribution (`antigravity-home`)

Layer-3 WSL2 Distribution-as-Code package producing `antigravity-home.wsl` on **Ubuntu 26.04 LTS**, engineered as an isolated multi-user Linux sandbox for household **Antigravity Remote Control** (`1 daemon = 1 Google Account` per unprivileged Linux user).

---

## 1. Security & Isolation Guarantees

| Boundary                             | Enforcement Mechanism                                                                                                                      | Protection Achieved                                                                        |
| :----------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------- | :----------------------------------------------------------------------------------------- |
| **Windows Filesystem (`C:\`)**       | `[automount] enabled=false` in [`etc/wsl.conf`](./etc/wsl.conf)                                                                            | Zero visibility of `/mnt/c` or Windows user profiles.                                      |
| **Windows Interop (`.exe`)**         | `[interop] enabled=false`, `appendWindowsPath=false`                                                                                       | Cannot invoke `powershell.exe`, `cmd.exe`, or Windows binaries.                            |
| **Cross-Distro `/mnt/wsl/projects`** | `uid=1000` reserved for local `homeadmin`; household users created at `uid >= 2001` without `sudo` + `chmod 0700` on `/home/tupy/projects` | Household accounts receive `Permission denied` on maintainer repositories.                 |
| **Per-User Privacy**                 | `chmod 0700 /home/<user>`, independent `~/.gemini/` state                                                                                  | Each household member authenticates with their own Google Account and isolated filesystem. |
| **Zero Corporate Tooling**           | Independent `FROM ubuntu:26.04` (does NOT extend `base/`)                                                                                  | No `infisical`, `cf`, `docker`, `gh`, `mani`, or corporate credentials.                    |

---

## 2. Onboarding a Household Member

1. Install from the corporate WSL catalog:
   ```powershell
   gh tl distro install antigravity-home
   ```
2. Provision an unprivileged household user (`uid >= 2001`, no `sudo`, `linger` enabled, `agy` CLI installed):
   ```bash
   sudo home-add-user maria
   ```
3. Have the household member authenticate with **their own Google Account** and start their persistent daemon:
   ```bash
   wsl -d antigravity-home -u maria -- bash -lc 'agy login && agy remote-control start --name "home-maria"'
   ```
4. Keep the WSL2 instance alive in the background via a hidden Windows Scheduled Task at logon/boot (`systemd` services alone do not prevent WSL2 idle shutdown):
   ```powershell
   wsl.exe -d antigravity-home -u homeadmin --exec /usr/bin/sleep infinity
   ```

---

## 3. Local Build & Verification

```bash
mkdir -p output
docker buildx build -f distributions/home/Dockerfile --target rootfs --output type=tar,dest=output/antigravity-home.tar .
gzip -9 -f output/antigravity-home.tar
mv output/antigravity-home.tar.gz output/antigravity-home.wsl
```

---

## 4. Navigation

- [WSL2 Distributions Subsystem (`../README.md`)](../README.md)
- [Base Developer Distribution (`../base/README.md`)](../base/README.md)
- [Cluster Kubernetes Distribution (`../cluster/README.md`)](../cluster/README.md)
- [Foundation Monorepo Root (`../../README.md`)](../../README.md)

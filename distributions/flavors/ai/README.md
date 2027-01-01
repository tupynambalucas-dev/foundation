# Isolated AI Sandbox Distribution (`tupynambalucas-ai`)

Layer-3 WSL2 distribution flavor defining `tupynambalucas-ai.wsl` (Ubuntu 26.04 LTS), an isolated multi-user AI runtime and Antigravity Remote Control sandbox completely decoupled from corporate credentials and Windows host mounts.

---

## 1. Isolation Guarantees

Built independently `FROM ubuntu:26.04` via [`docker-bake.hcl`](../../docker-bake.hcl):

- **Zero Corporate Tooling**: Does NOT inherit `os-common`; zero `infisical`, `cf`, `gh`, `docker`, or `mani`.
- **No Host Bridging**: [`etc/wsl.conf`](./etc/wsl.conf) enforces `automount=false` and `interop=false`.
- **Multi-User Isolation**: Local admin `aiadmin` (`uid=1000`) provisions unprivileged users (`uid >= 2001`, no `sudo`, `chmod 0700`) via `sudo ai-add-user <username>`.

---

## 2. Installation & User Provisioning

```powershell
# Install isolated AI sandbox distribution
gh tl distro install tupynambalucas-ai

# Provision an unprivileged user (uid >= 2001, no sudo)
wsl -d tupynambalucas-ai -u aiadmin -- sudo ai-add-user <username>
```

---

## 3. Navigation

- [Distributions Subsystem (`../../README.md`)](../../README.md)
- [Development Flavor (`../development/README.md`)](../development/README.md)
- [Cluster Flavor (`../cluster/README.md`)](../cluster/README.md)

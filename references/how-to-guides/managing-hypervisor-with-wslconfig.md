# Managing Hypervisor Resources with `.wslconfig`

How-to guide for deploying and tuning `%UserProfile%\.wslconfig` using the authoritative template in [`virtualization/config/.wslconfig.example`](../../virtualization/config/.wslconfig.example).

---

## Authoritative Template

```ini
[wsl2]
memory=16GB
processors=8
swap=4GB
localhostForwarding=true
nestedVirtualization=true
dnsTunneling=true
autoProxy=true

[experimental]
autoMemoryReclaim=gradual
sparseVhd=true
bestEffortDnsParsing=true
```

## Automated Deployment (Recommended)

```powershell
gh tl host prepare
wsl --shutdown
gh tl host verify
```

`gh tl host prepare` backs up any pre-existing `%UserProfile%\.wslconfig` to `%UserProfile%\.wslconfig.bak` prior to deploying the template. Always run `wsl --shutdown` after modifying `.wslconfig` so the Hyper-V utility VM applies updated memory and processor bounds.

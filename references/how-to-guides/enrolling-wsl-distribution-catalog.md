# Enrolling the WSL2 Distribution Catalog

How-to guide for registering the `tupynambalucas-dev/foundation` WSL `ModernDistributions` catalog on Windows 11 hosts.

---

## Production Enrollment (Recommended)

Run from an elevated Administrator terminal:

```powershell
gh tl host prepare
wsl --list --online
```

Alternatively, double-click or import [`virtualization/registry/tupynambalucas-dev.reg`](../../virtualization/registry/tupynambalucas-dev.reg) to register:

```ini
[HKEY_LOCAL_MACHINE\SOFTWARE\Microsoft\Windows\CurrentVersion\Lxss]
"DistributionListUrlAppend"="https://github.com/tupynambalucas-dev/foundation/releases/latest/download/DistributionInfo.json"
```

## Local Manifest Testing Override (No PowerShell Required)

```powershell
# Enroll local DistributionInfo.json as a file:/// URI
gh tl host prepare --local-manifest distributions\catalog\DistributionInfo.json --skip-wslconfig --skip-wallpaper

# Remove override when done
gh tl host prepare --clear-override --skip-wslconfig --skip-wallpaper
```

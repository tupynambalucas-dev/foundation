# Getting Started with Foundation

Step-by-step tutorial to bootstrap a Windows 11 developer workstation using `tupynambalucas-dev/foundation` and the `gh tl` CLI extension.

---

## Prerequisites

- Windows 11 Build 22621+ with WSL 2.4.4+ enabled.
- Git `>= 2.36.0` (required for `hasconfig:remote.*.url` conditional includes and SSH commit signing).
- GitHub CLI (`gh`) authenticated via `gh auth login --web -s admin:public_key,admin:ssh_signing_key`.
- Node.js 22+, `pnpm` 12.6+, and Go 1.27+ (when building from source).

## 1. Install the `gh tl` Extension

```powershell
gh extension install tupynambalucas-dev/foundation
```

## 2. Configure Cryptographic Git & SSH Identity

```powershell
gh tl onboard --name "Your Name" --email "contato@tupynambalucas.dev"
```

This generates `~/.ssh/github_tupynambalucas-dev_ed25519` (and `.pub`), uploads Authentication and Signing keys via GitHub API, writes `~/.gitconfig-tupynambalucas-dev` pointing `user.signingkey` to the `.pub` file path, updates `~/.ssh/allowed_signers`, and executes `gh tl verify`.

## 3. Prepare Windows Host & Hypervisor Settings

Run from an elevated Administrator terminal:

```powershell
gh tl host prepare
gh tl host verify
```

`host prepare` registers `DistributionListUrlAppend` pointing to `https://github.com/tupynambalucas-dev/foundation/releases/latest/download/DistributionInfo.json`, backs up and deploys `%UserProfile%\.wslconfig` (`memory=16GB`, `processors=8`, `swap=4GB`, `nestedVirtualization=true`, `dnsTunneling=true`, `sparseVhd=true`), and stages `monygang.png` into Windows Terminal fragments. `host verify` checks all 6 readiness gates (including Gate 6 Cloudflare `cf` CLI) and exits non-zero if any critical gate fails.

## 4. Install the Sovereign WSL2 Distribution

```powershell
gh tl distro list
gh tl distro install tupynambalucas-dev
```

On first launch, OOBE runs `/etc/oobe.sh`, provisions user `tupy` (`uid=1000`), and bridges your Windows `~/.ssh` keys and `~/.gitconfig*` files into WSL2 without duplicating private keys.

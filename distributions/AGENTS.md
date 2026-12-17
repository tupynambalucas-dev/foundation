<context-hierarchy>
  <parent-context path="../AGENTS.md" description="Layer 1: Foundation Monorepo Root Agent Context Router" />
</context-hierarchy>

# WSL2 Distribution-as-Code Subsystem Agent Context (`distributions/`)

Layer-2 bounded context router for `foundation/distributions/`, governing declarative Docker Buildx rootfs images, the authoritative Microsoft WSL `ModernDistributions` catalog (`DistributionInfo.json`), OOBE provisioning scripts, Windows Terminal JSON fragment templates, and workspace validation (`@tupynambalucas-dev/foundation-distributions`).

## Verification Commands (Commands-First)

```bash
pnpm --filter @tupynambalucas-dev/foundation-distributions lint
shellcheck distributions/shared/oobe-common.sh distributions/shared/systemd-mask.sh distributions/base/etc/oobe.sh distributions/cluster/etc/oobe.sh
```

## Subsystem Architecture & Layer-3 Packages

| Layer | Package                                         | Context Router                             | Documentation                              | Artifact Produced                                                           |
| :---: | :---------------------------------------------- | :----------------------------------------- | :----------------------------------------- | :-------------------------------------------------------------------------- |
| **3** | [`distributions/base/`](./base/AGENTS.md)       | [`base/AGENTS.md`](./base/AGENTS.md)       | [`base/README.md`](./base/README.md)       | `tupynambalucas-dev.wsl` (Ubuntu 26.04 LTS Daily Developer Workstation)     |
| **3** | [`distributions/cluster/`](./cluster/AGENTS.md) | [`cluster/AGENTS.md`](./cluster/AGENTS.md) | [`cluster/README.md`](./cluster/README.md) | `tupynambalucas-dev-cluster.wsl` (Ubuntu 26.04 LTS Kubernetes `k3d` Engine) |

Shared assets governed directly by this Layer-2 router (no child `AGENTS.md` or `README.md` permitted):

- [`distributions/package.json`](./package.json): Workspace manifest (`@tupynambalucas-dev/foundation-distributions`) running JSON schema lint across catalog and Terminal profiles.
- [`distributions/catalog/DistributionInfo.json`](./catalog/DistributionInfo.json): SSOT manifest pointing to `tupynambalucas-dev/foundation` releases.
- [`distributions/shared/oobe-common.sh`](./shared/oobe-common.sh): First-boot user creation (`tupy`, `uid=1000`), dynamic Windows drive translation (`wslpath -u`), SSH/gitconfig bridging, and `monygang.png` staging.
- [`distributions/shared/systemd-mask.sh`](./shared/systemd-mask.sh): Masks conflicting systemd units required by Microsoft WSL 2.4.4+ / 3.0+.

## Mandatory WSL 2.4.4+ / 3.0+ Rootfs & Terminal Invariants

1. **Configuration Permissions**: `/etc/wsl.conf` and `/etc/wsl-distribution.conf` MUST be owned by `root:root` (`0644`); `/etc/oobe.sh` and `/usr/lib/wsl/oobe-common.sh` MUST be `0755`.
2. **Rootfs Hygiene**: Never include `/etc/resolv.conf`, `/boot/*` kernels, or `/etc/shadow` password hashes inside exported `.wsl` archives.
3. **Systemd Conflict Masking**: Always execute `/tmp/systemd-mask.sh` during image build.
4. **Strict RFC 8259 JSON in `terminal-profile.json`**: Comments (`//`) are strictly forbidden in `assets/terminal-profile.json`.
5. **WSL Issue `#13323` Guardrail**: Never set `"startingDirectory"` inside `terminal-profile.json`; WSL automatically injects `--cd ~`.

# Distribution-as-Code & OCI Buildx Mechanics

Architectural explanation of how `foundation/distributions/` turns declarative Dockerfiles into gzip-compressed `.wsl` Modern Distributions.

---

## Multi-Stage Build Pipeline

1. **Base Image (`distributions/base/Dockerfile`)**: Starts from `ubuntu:26.04`, installs the polyglot engineering toolchain (Go, Node.js, pnpm, Docker with socket activation `docker.socket`, `gh`, `mani`, `infisical`, `cf` CLI), configures `/etc/wsl.conf` and `/etc/wsl-distribution.conf`, runs `distributions/shared/systemd-mask.sh`, and copies the root filesystem into `FROM scratch AS rootfs`.
2. **Cluster Image (`distributions/cluster/Dockerfile`)**: Extends `FROM ${BASE_IMAGE}` (`tupynambalucas-dev-base:latest`, loaded into the local daemon via `--load` prior to cluster build), adds `k3d`, `kubectl`, `helm`, `skaffold`, `kubeseal`, enables `docker.service` + `containerd.service`, removes the inherited base icon `/usr/lib/wsl/tupynambalucas-dev.ico`, and applies `99-kubernetes.conf`.
3. **Archive Packaging (`.github/actions/package-wsl-distro/action.yml`)**: Exports the `rootfs` stage to a tar archive, compresses it with `gzip -9` into `<distro-name>.wsl`, and computes the `0x`-prefixed SHA-256 digest stamped into `DistributionInfo.json`.

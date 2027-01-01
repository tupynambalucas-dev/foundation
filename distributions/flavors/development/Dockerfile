# syntax=docker/dockerfile:1.7
ARG COMMON_IMAGE=common
FROM ${COMMON_IMAGE} AS builder
SHELL ["/bin/bash", "-o", "pipefail", "-c"]

ENV DEBIAN_FRONTEND=noninteractive \
    NODE_MAJOR=22 \
    PNPM_VERSION=12.6.0 \
    CF_CLI_VERSION=0.15.0 \
    CF_SEND_TELEMETRY=false \
    GO_VERSION=1.27.3 \
    MANI_VERSION=0.36.0 \
    TASK_VERSION=3.55.0 \
    LEFTHOOK_VERSION=2.3.3 \
    GFOLD_VERSION=2026.12.1 \
    DELTA_VERSION=0.26.3 \
    LAZYGIT_VERSION=0.69.0 \
    RESTIC_VERSION=0.20.0 \
    RCLONE_VERSION=1.76.1 \
    GOLANGCI_LINT_VERSION=2.16.0 \
    STARSHIP_VERSION=1.28.1

# 1. Interactive Zsh shell, native plugins, Node.js v22 LTS, pnpm v12, and official Cloudflare CLI
RUN curl -fsSL https://deb.nodesource.com/setup_${NODE_MAJOR}.x | bash - \
    && apt-get install -y --no-install-recommends \
      nodejs \
      zsh \
      zsh-autosuggestions \
      zsh-syntax-highlighting \
    && corepack enable \
    && corepack prepare pnpm@${PNPM_VERSION} --activate \
    && npm install --global cf@${CF_CLI_VERSION} \
    && printf 'export CF_SEND_TELEMETRY=false\n' > /etc/profile.d/cloudflare-cf.sh \
    && chmod 0644 /etc/profile.d/cloudflare-cf.sh \
    && cf --version && cloudflare --version

# 2. Go Runtime, Mani (alajmo/mani), Git/Backup Productivity Suite, and golangci-lint v2
RUN set -euo pipefail \
    && ARCH="$(dpkg --print-architecture)" \
    && case "$ARCH" in \
         amd64) ARCH_X64="x86_64"; ARCH_RUST="x86_64"; ARCH_GFOLD="x86-64" ;; \
         arm64) ARCH_X64="arm64"; ARCH_RUST="aarch64"; ARCH_GFOLD="aarch64" ;; \
         *) echo "Unsupported architecture: $ARCH" >&2; exit 1 ;; \
       esac \
    && TMPDIR="$(mktemp -d)" \
    && cd "$TMPDIR" \
    # Go runtime
    && curl -fsSL "https://go.dev/dl/go${GO_VERSION}.linux-${ARCH}.tar.gz" | tar -C /usr/local -xzf - \
    && ln -sf /usr/local/go/bin/go /usr/local/bin/go \
    && ln -sf /usr/local/go/bin/gofmt /usr/local/bin/gofmt \
    # Mani CLI (alajmo/mani with SHA-256 verification)
    && MANI_TAR="mani_${MANI_VERSION}_linux_${ARCH}.tar.gz" \
    && curl -fsSL "https://github.com/alajmo/mani/releases/download/v${MANI_VERSION}/${MANI_TAR}" -o "${MANI_TAR}" \
    && curl -fsSL "https://github.com/alajmo/mani/releases/download/v${MANI_VERSION}/checksums.txt" -o mani_checksums.txt \
    && awk -v f="${MANI_TAR}" '$2 == f || $2 == ("*" f) {print}' mani_checksums.txt | sha256sum -c - \
    && tar -C /usr/local/bin -xzf "${MANI_TAR}" mani \
    && chmod 0755 /usr/local/bin/mani \
    # Task CLI (go-task/task with SHA-256 verification)
    && TASK_TAR="task_linux_${ARCH}.tar.gz" \
    && curl -fsSL "https://github.com/go-task/task/releases/download/v${TASK_VERSION}/${TASK_TAR}" -o "${TASK_TAR}" \
    && curl -fsSL "https://github.com/go-task/task/releases/download/v${TASK_VERSION}/task_checksums.txt" -o task_checksums.txt \
    && awk -v f="${TASK_TAR}" '$2 == f || $2 == ("*" f) {print}' task_checksums.txt | sha256sum -c - \
    && tar -C /usr/local/bin -xzf "${TASK_TAR}" task \
    && chmod 0755 /usr/local/bin/task \
    # Lefthook (Git hooks manager with SHA-256 verification)
    && LEFTHOOK_GZ="lefthook_${LEFTHOOK_VERSION}_Linux_${ARCH_X64}.gz" \
    && curl -fsSL "https://github.com/evilmartians/lefthook/releases/download/v${LEFTHOOK_VERSION}/${LEFTHOOK_GZ}" -o "${LEFTHOOK_GZ}" \
    && curl -fsSL "https://github.com/evilmartians/lefthook/releases/download/v${LEFTHOOK_VERSION}/lefthook_checksums.txt" -o lefthook_checksums.txt \
    && awk -v f="${LEFTHOOK_GZ}" '$2 == f || $2 == ("*" f) {print}' lefthook_checksums.txt | sha256sum -c - \
    && gunzip -c "${LEFTHOOK_GZ}" > /usr/local/bin/lefthook \
    && chmod 0755 /usr/local/bin/lefthook \
    # gfold (read-only Git radar)
    && curl -fsSL "https://github.com/nickgerace/gfold/releases/download/${GFOLD_VERSION}/gfold-linux-gnu-${ARCH_GFOLD}" -o /usr/local/bin/gfold \
    && chmod 0755 /usr/local/bin/gfold \
    # git-delta (syntax-highlighted diff pager)
    && DELTA_TAR="delta-${DELTA_VERSION}-${ARCH_RUST}-unknown-linux-gnu.tar.gz" \
    && curl -fsSL "https://github.com/dandavison/delta/releases/download/${DELTA_VERSION}/${DELTA_TAR}" -o "${DELTA_TAR}" \
    && tar -xzf "${DELTA_TAR}" --strip-components=1 -C /usr/local/bin "delta-${DELTA_VERSION}-${ARCH_RUST}-unknown-linux-gnu/delta" \
    && chmod 0755 /usr/local/bin/delta \
    # lazygit (Git TUI with SHA-256 verification)
    && LAZYGIT_TAR="lazygit_${LAZYGIT_VERSION}_linux_${ARCH_X64}.tar.gz" \
    && curl -fsSL "https://github.com/jesseduffield/lazygit/releases/download/v${LAZYGIT_VERSION}/${LAZYGIT_TAR}" -o "${LAZYGIT_TAR}" \
    && curl -fsSL "https://github.com/jesseduffield/lazygit/releases/download/v${LAZYGIT_VERSION}/checksums.txt" -o lazygit_checksums.txt \
    && awk -v f="${LAZYGIT_TAR}" '$2 == f || $2 == ("*" f) {print}' lazygit_checksums.txt | sha256sum -c - \
    && tar -C /usr/local/bin -xzf "${LAZYGIT_TAR}" lazygit \
    && chmod 0755 /usr/local/bin/lazygit \
    # restic (AES-256 deduplicated backup with SHA-256 verification)
    && RESTIC_BZ2="restic_${RESTIC_VERSION}_linux_${ARCH}.bz2" \
    && curl -fsSL "https://github.com/restic/restic/releases/download/v${RESTIC_VERSION}/${RESTIC_BZ2}" -o "${RESTIC_BZ2}" \
    && curl -fsSL "https://github.com/restic/restic/releases/download/v${RESTIC_VERSION}/SHA256SUMS" -o restic_checksums.txt \
    && awk -v f="${RESTIC_BZ2}" '$2 == f || $2 == ("*" f) {print}' restic_checksums.txt | sha256sum -c - \
    && bunzip2 -c "${RESTIC_BZ2}" > /usr/local/bin/restic \
    && chmod 0755 /usr/local/bin/restic \
    # rclone (cloud mirror CLI)
    && RCLONE_ZIP="rclone-v${RCLONE_VERSION}-linux-${ARCH}.zip" \
    && curl -fsSL "https://github.com/rclone/rclone/releases/download/v${RCLONE_VERSION}/${RCLONE_ZIP}" -o "${RCLONE_ZIP}" \
    && unzip -j "${RCLONE_ZIP}" "rclone-v${RCLONE_VERSION}-linux-${ARCH}/rclone" -d /usr/local/bin \
    && chmod 0755 /usr/local/bin/rclone \
    # golangci-lint v2 (pinned to .golangci-lint-version with SHA-256 verification)
    && GCL_TAR="golangci-lint-${GOLANGCI_LINT_VERSION}-linux-${ARCH}.tar.gz" \
    && curl -fsSL "https://github.com/golangci/golangci-lint/releases/download/v${GOLANGCI_LINT_VERSION}/${GCL_TAR}" -o "${GCL_TAR}" \
    && curl -fsSL "https://github.com/golangci/golangci-lint/releases/download/v${GOLANGCI_LINT_VERSION}/golangci-lint-${GOLANGCI_LINT_VERSION}-checksums.txt" -o gcl_checksums.txt \
    && awk -v f="${GCL_TAR}" '$2 == f || $2 == ("*" f) {print}' gcl_checksums.txt | sha256sum -c - \
    && tar -xzf "${GCL_TAR}" --strip-components=1 -C /usr/local/bin "golangci-lint-${GOLANGCI_LINT_VERSION}-linux-${ARCH}/golangci-lint" \
    && chmod 0755 /usr/local/bin/golangci-lint \
    # starship (fast Rust shell prompt with SHA-256 verification)
    && STARSHIP_TAR="starship-${ARCH_RUST}-unknown-linux-musl.tar.gz" \
    && curl -fsSL "https://github.com/starship/starship/releases/download/v${STARSHIP_VERSION}/${STARSHIP_TAR}" -o "${STARSHIP_TAR}" \
    && curl -fsSL "https://github.com/starship/starship/releases/download/v${STARSHIP_VERSION}/${STARSHIP_TAR}.sha256" -o starship.sha256 \
    && printf '%s  %s\n' "$(cat starship.sha256)" "${STARSHIP_TAR}" | sha256sum -c - \
    && tar -C /usr/local/bin -xzf "${STARSHIP_TAR}" starship \
    && chmod 0755 /usr/local/bin/starship \
    && rm -rf "$TMPDIR"

# 3. Development WSL Distribution Configuration, Shell Skeleton, OOBE, Assets, Bind-Mount Helper, and Systemd Hygiene
RUN mkdir -p /etc/skel/.config
COPY distributions/flavors/development/assets/tupynambalucas-development.ico /usr/lib/wsl/tupynambalucas-development.ico
COPY distributions/flavors/development/assets/terminal-profile.json /usr/lib/wsl/terminal-profile.json
COPY distributions/flavors/development/etc/skel/.zshrc /etc/skel/.zshrc
COPY distributions/flavors/development/etc/skel/.config/starship.toml /etc/skel/.config/starship.toml
COPY distributions/flavors/development/etc/wsl.conf /etc/wsl.conf
COPY distributions/flavors/development/etc/wsl-distribution.conf /etc/wsl-distribution.conf
COPY distributions/flavors/development/etc/wsl-share-projects.sh /usr/local/bin/wsl-share-projects.sh
COPY distributions/flavors/development/etc/oobe.sh /etc/oobe.sh
COPY distributions/shared/systemd-mask.sh /tmp/systemd-mask.sh

RUN chown -R root:root /etc/skel/.zshrc /etc/skel/.config /etc/wsl.conf /etc/wsl-distribution.conf /etc/oobe.sh /usr/local/bin/wsl-share-projects.sh /usr/lib/wsl/tupynambalucas-development.ico /usr/lib/wsl/terminal-profile.json \
    && chmod 0644 /etc/skel/.zshrc /etc/skel/.config/starship.toml /etc/wsl.conf /etc/wsl-distribution.conf /usr/lib/wsl/tupynambalucas-development.ico /usr/lib/wsl/terminal-profile.json \
    && chmod 0755 /etc/oobe.sh /usr/local/bin/wsl-share-projects.sh /tmp/systemd-mask.sh \
    && /tmp/systemd-mask.sh

# Flatten into a clean single-layer rootfs for tar export
FROM scratch AS rootfs
COPY --from=builder / /

# syntax=docker/dockerfile:1.7
FROM ubuntu:26.04 AS builder
SHELL ["/bin/bash", "-o", "pipefail", "-c"]

ENV DEBIAN_FRONTEND=noninteractive \
    LANG=en_US.UTF-8 \
    LC_ALL=en_US.UTF-8 \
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
    GOLANGCI_LINT_VERSION=2.16.0

# 1. Remove Ubuntu default uid=1000 user to prevent OOBE collision with tupy (uid=1000)
#    and install core OS packages, systemd, zsh, rsync, bzip2, and build essentials
RUN userdel -r ubuntu 2>/dev/null || true \
    && groupdel ubuntu 2>/dev/null || true \
    && apt-get update && apt-get install -y --no-install-recommends \
    bzip2 \
    ca-certificates \
    curl \
    dbus \
    git \
    gnupg \
    jq \
    less \
    locales \
    lsb-release \
    make \
    openssh-client \
    procps \
    rsync \
    sudo \
    systemd \
    systemd-sysv \
    unzip \
    wget \
    xz-utils \
    zip \
    zsh \
    && locale-gen en_US.UTF-8 \
    && update-locale LANG=en_US.UTF-8

# 2. GitHub CLI (gh), Docker CLI + Socket-Activated Engine, and Infisical CLI
RUN install -m 0755 -d /etc/apt/keyrings \
    && curl -fsSL https://cli.github.com/packages/githubcli-archive-keyring.gpg -o /etc/apt/keyrings/githubcli-archive-keyring.gpg \
    && chmod go+r /etc/apt/keyrings/githubcli-archive-keyring.gpg \
    && echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/githubcli-archive-keyring.gpg] https://cli.github.com/packages stable main" > /etc/apt/sources.list.d/github-cli.list \
    && curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc \
    && chmod a+r /etc/apt/keyrings/docker.asc \
    && echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu $(. /etc/os-release && echo "$VERSION_CODENAME") stable" > /etc/apt/sources.list.d/docker.list \
    && curl -1sLf 'https://artifacts-cli.infisical.com/setup.deb.sh' | bash \
    && apt-get update && apt-get install -y --no-install-recommends \
    gh \
    docker-ce \
    docker-ce-cli \
    containerd.io \
    docker-buildx-plugin \
    docker-compose-plugin \
    infisical \
    && systemctl disable docker.service \
    && systemctl enable docker.socket

# 3. Node.js v22 LTS, pnpm v12, and official Cloudflare CLI (cf / cloudflare)
RUN curl -fsSL https://deb.nodesource.com/setup_${NODE_MAJOR}.x | bash - \
    && apt-get install -y --no-install-recommends nodejs \
    && corepack enable \
    && corepack prepare pnpm@${PNPM_VERSION} --activate \
    && npm install --global cf@${CF_CLI_VERSION} \
    && printf 'export CF_SEND_TELEMETRY=false\n' > /etc/profile.d/cloudflare-cf.sh \
    && chmod 0644 /etc/profile.d/cloudflare-cf.sh \
    && cf --version && cloudflare --version

# 4. Go Runtime, Mani (alajmo/mani), Git/Backup Productivity Suite, and golangci-lint v2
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
    && rm -rf "$TMPDIR"

# 5. WSL Distribution Configuration, OOBE, Assets, Bind-Mount Helper, and Systemd Hygiene
RUN mkdir -p /usr/lib/wsl
COPY distributions/shared/assets/monygang.png /usr/lib/wsl/monygang.png
COPY distributions/base/assets/tupynambalucas-dev.ico /usr/lib/wsl/tupynambalucas-dev.ico
COPY distributions/base/assets/terminal-profile.json /usr/lib/wsl/terminal-profile.json
COPY distributions/base/etc/wsl.conf /etc/wsl.conf
COPY distributions/base/etc/wsl-distribution.conf /etc/wsl-distribution.conf
COPY distributions/shared/oobe-common.sh /usr/lib/wsl/oobe-common.sh
COPY distributions/shared/wsl-share-projects.sh /usr/local/bin/wsl-share-projects.sh
COPY distributions/base/etc/oobe.sh /etc/oobe.sh
COPY distributions/shared/systemd-mask.sh /tmp/systemd-mask.sh

RUN chown root:root /etc/wsl.conf /etc/wsl-distribution.conf /etc/oobe.sh /usr/lib/wsl/oobe-common.sh /usr/local/bin/wsl-share-projects.sh /usr/lib/wsl/monygang.png /usr/lib/wsl/tupynambalucas-dev.ico /usr/lib/wsl/terminal-profile.json \
    && chmod 0644 /etc/wsl.conf /etc/wsl-distribution.conf /usr/lib/wsl/tupynambalucas-dev.ico /usr/lib/wsl/terminal-profile.json /usr/lib/wsl/monygang.png \
    && chmod 0755 /etc/oobe.sh /usr/lib/wsl/oobe-common.sh /usr/local/bin/wsl-share-projects.sh /tmp/systemd-mask.sh \
    && /tmp/systemd-mask.sh

# Flatten into a clean single-layer rootfs for tar export
FROM scratch AS rootfs
COPY --from=builder / /

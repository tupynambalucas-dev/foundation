# syntax=docker/dockerfile:1.7
FROM ubuntu:26.04 AS os-common
SHELL ["/bin/bash", "-o", "pipefail", "-c"]

ENV DEBIAN_FRONTEND=noninteractive \
    LANG=en_US.UTF-8 \
    LC_ALL=en_US.UTF-8

# 1. Remove Ubuntu default uid=1000 user to prevent OOBE collision with tupy (uid=1000)
#    and install shared core OS packages, systemd, zsh, rsync, bzip2, and base utilities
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
#    Note: docker.service is disabled by default; cluster flavor enables it explicitly.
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

# 3. Shared WSL OOBE library and Terminal wallpaper (zero flavor-specific branding)
RUN mkdir -p /usr/lib/wsl
COPY distributions/shared/assets/monygang.png /usr/lib/wsl/monygang.png
COPY distributions/shared/oobe-common.sh /usr/lib/wsl/oobe-common.sh

RUN chown root:root /usr/lib/wsl/monygang.png /usr/lib/wsl/oobe-common.sh \
    && chmod 0644 /usr/lib/wsl/monygang.png \
    && chmod 0755 /usr/lib/wsl/oobe-common.sh

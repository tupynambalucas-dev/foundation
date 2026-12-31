# syntax=docker/dockerfile:1.7
FROM ubuntu:26.04 AS builder
SHELL ["/bin/bash", "-o", "pipefail", "-c"]

ENV DEBIAN_FRONTEND=noninteractive \
    LANG=en_US.UTF-8 \
    LC_ALL=en_US.UTF-8

# 1. Remove default Ubuntu uid=1000 user to prevent OOBE collision with homeadmin (uid=1000)
#    and install minimal household sandbox packages (zero corporate tooling)
RUN userdel -r ubuntu 2>/dev/null || true \
    && groupdel ubuntu 2>/dev/null || true \
    && apt-get update && apt-get install -y --no-install-recommends \
    ca-certificates \
    curl \
    dbus \
    git \
    jq \
    less \
    locales \
    openssh-client \
    procps \
    python3 \
    sudo \
    systemd \
    systemd-sysv \
    unzip \
    zip \
    && locale-gen en_US.UTF-8 \
    && update-locale LANG=en_US.UTF-8

# 2. WSL Distribution Configuration, Isolated OOBE, Household Onboarding Helper, and Systemd Hygiene
RUN mkdir -p /usr/lib/wsl
COPY distributions/home/assets/antigravity-home.ico /usr/lib/wsl/antigravity-home.ico
COPY distributions/home/assets/terminal-profile.json /usr/lib/wsl/terminal-profile.json
COPY distributions/home/etc/wsl.conf /etc/wsl.conf
COPY distributions/home/etc/wsl-distribution.conf /etc/wsl-distribution.conf
COPY distributions/home/etc/oobe.sh /etc/oobe.sh
COPY distributions/home/etc/home-add-user.sh /usr/local/bin/home-add-user
COPY distributions/shared/systemd-mask.sh /tmp/systemd-mask.sh

RUN chown root:root /etc/wsl.conf /etc/wsl-distribution.conf /etc/oobe.sh /usr/local/bin/home-add-user /usr/lib/wsl/antigravity-home.ico /usr/lib/wsl/terminal-profile.json \
    && chmod 0644 /etc/wsl.conf /etc/wsl-distribution.conf /usr/lib/wsl/antigravity-home.ico /usr/lib/wsl/terminal-profile.json \
    && chmod 0755 /etc/oobe.sh /usr/local/bin/home-add-user /tmp/systemd-mask.sh \
    && /tmp/systemd-mask.sh

# Flatten into a clean single-layer rootfs for tar export
FROM scratch AS rootfs
COPY --from=builder / /

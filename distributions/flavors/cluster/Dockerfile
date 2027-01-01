# syntax=docker/dockerfile:1.7
ARG COMMON_IMAGE=common
FROM ${COMMON_IMAGE} AS builder
SHELL ["/bin/bash", "-o", "pipefail", "-c"]

ENV DEBIAN_FRONTEND=noninteractive \
    K3D_VERSION=v5.8.3 \
    KUBECTL_VERSION=v1.31.4 \
    HELM_VERSION=v3.16.4 \
    SKAFFOLD_VERSION=v2.13.2 \
    KUBESEAL_VERSION=0.27.1

# 1. Networking & Kubernetes node prerequisites (enable always-on Docker/containerd)
RUN apt-get update && apt-get install -y --no-install-recommends \
    bash-completion \
    conntrack \
    ebtables \
    ethtool \
    iproute2 \
    iptables \
    kmod \
    socat \
    util-linux \
    && systemctl enable docker.service containerd.service

# 2. Install kubectl, k3d, Helm, Skaffold, and kubeseal
RUN ARCH=$(dpkg --print-architecture) \
    && curl -fsSL "https://dl.k8s.io/release/${KUBECTL_VERSION}/bin/linux/${ARCH}/kubectl" -o /usr/local/bin/kubectl \
    && curl -fsSL "https://github.com/k3d-io/k3d/releases/download/${K3D_VERSION}/k3d-linux-${ARCH}" -o /usr/local/bin/k3d \
    && curl -fsSL "https://get.helm.sh/helm-${HELM_VERSION}-linux-${ARCH}.tar.gz" | tar -xzO linux-${ARCH}/helm > /usr/local/bin/helm \
    && curl -fsSL "https://storage.googleapis.com/skaffold/releases/${SKAFFOLD_VERSION}/skaffold-linux-${ARCH}" -o /usr/local/bin/skaffold \
    && curl -fsSL "https://github.com/bitnami-labs/sealed-secrets/releases/download/v${KUBESEAL_VERSION}/kubeseal-${KUBESEAL_VERSION}-linux-${ARCH}.tar.gz" | tar -xzO kubeseal > /usr/local/bin/kubeseal \
    && chmod 0755 /usr/local/bin/kubectl /usr/local/bin/k3d /usr/local/bin/helm /usr/local/bin/skaffold /usr/local/bin/kubeseal

# 3. Apply Cluster WSL Config, Kernel Tuning (inotify/sysctl), and OOBE
# Note: /usr/lib/wsl/monygang.png and /usr/lib/wsl/oobe-common.sh are inherited from os-common
COPY distributions/flavors/cluster/assets/tupynambalucas-cluster.ico /usr/lib/wsl/tupynambalucas-cluster.ico
COPY distributions/flavors/cluster/assets/terminal-profile.json /usr/lib/wsl/terminal-profile.json
COPY distributions/flavors/cluster/etc/skel/.bashrc /etc/skel/.bashrc
COPY distributions/flavors/cluster/etc/sysctl.d/99-kubernetes.conf /etc/sysctl.d/99-kubernetes.conf
COPY distributions/flavors/cluster/etc/wsl.conf /etc/wsl.conf
COPY distributions/flavors/cluster/etc/wsl-distribution.conf /etc/wsl-distribution.conf
COPY distributions/flavors/cluster/etc/oobe.sh /etc/oobe.sh
COPY distributions/shared/systemd-mask.sh /tmp/systemd-mask.sh

RUN chown root:root /etc/skel/.bashrc /etc/wsl.conf /etc/wsl-distribution.conf /etc/oobe.sh /etc/sysctl.d/99-kubernetes.conf /usr/lib/wsl/tupynambalucas-cluster.ico /usr/lib/wsl/terminal-profile.json \
    && chmod 0644 /etc/skel/.bashrc /etc/wsl.conf /etc/wsl-distribution.conf /etc/sysctl.d/99-kubernetes.conf /usr/lib/wsl/tupynambalucas-cluster.ico /usr/lib/wsl/terminal-profile.json \
    && chmod 0755 /etc/oobe.sh /tmp/systemd-mask.sh \
    && /tmp/systemd-mask.sh

# Flatten into a clean single-layer rootfs for tar export
FROM scratch AS rootfs
COPY --from=builder / /

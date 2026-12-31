#!/usr/bin/env bash
set -euo pipefail

# Expose /home/tupy/projects via MS_SHARED /mnt/wsl/projects for zero-copy
# hot-reload with tupynambalucas-dev-cluster (uid=1000) while enforcing chmod 0700
# so unprivileged household users in antigravity-home (uid>=2001) get Permission denied.
SRC_DIR="/home/tupy/projects"
DST_DIR="/mnt/wsl/projects"

# On very first boot, [boot] command runs before /etc/oobe.sh creates /home/tupy/projects.
if [ ! -d "$SRC_DIR" ]; then
  exit 0
fi

chown 1000:1000 "$SRC_DIR"
chmod 0700 "$SRC_DIR"

mkdir -p "$DST_DIR"
if ! mountpoint -q "$DST_DIR"; then
  mount --bind "$SRC_DIR" "$DST_DIR"
fi

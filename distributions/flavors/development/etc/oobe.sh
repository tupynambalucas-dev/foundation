#!/usr/bin/env bash
set -euo pipefail

# Source shared enterprise OOBE provisioning logic
# shellcheck source=/dev/null
source /usr/lib/wsl/oobe-common.sh

provision_developer_account "tupy" "1000" "1000" "true" "/bin/zsh"

# Expose /home/tupy/projects immediately on first boot (before next WSL restart)
if [ -x /usr/local/bin/wsl-share-projects.sh ]; then
  /usr/local/bin/wsl-share-projects.sh
fi

# Enable systemd user linger for persistent Antigravity Remote Control daemon
if ! loginctl enable-linger tupy 2>/dev/null; then
  mkdir -p /var/lib/systemd/linger
  touch /var/lib/systemd/linger/tupy
fi

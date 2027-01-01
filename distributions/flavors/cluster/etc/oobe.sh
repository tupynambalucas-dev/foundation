#!/usr/bin/env bash
set -euo pipefail

# Source shared enterprise OOBE provisioning logic
# shellcheck source=/dev/null
source /usr/lib/wsl/oobe-common.sh

# Skip creating ~/projects directory so it can be linked cleanly to /mnt/wsl/projects
provision_developer_account "tupy" "1000" "1000" "false" "/bin/bash"

# Link ~/projects to the bind-mounted ext4 workspace shared from tupynambalucas-development
ln -sfn /mnt/wsl/projects /home/tupy/projects
chown -h tupy:tupy /home/tupy/projects

# Ensure kubeconfig directory is initialized with strict permissions
mkdir -p /home/tupy/.kube
chown -R tupy:tupy /home/tupy/.kube
chmod 0700 /home/tupy/.kube

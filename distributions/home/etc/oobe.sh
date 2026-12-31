#!/usr/bin/env bash
set -euo pipefail

# Isolated OOBE for antigravity-home:
# Reserves uid=1000 strictly for local maintenance account 'homeadmin'.
# Never bridges Windows %USERPROFILE%, SSH keys, or .gitconfig.
ADMIN_USER="homeadmin"
ADMIN_UID="1000"
ADMIN_GID="1000"

if ! getent passwd "$ADMIN_UID" >/dev/null 2>&1; then
  groupadd -g "$ADMIN_GID" "$ADMIN_USER" 2>/dev/null || true
  useradd -u "$ADMIN_UID" -g "$ADMIN_GID" -m -s /bin/bash -G sudo "$ADMIN_USER"
  echo "${ADMIN_USER} ALL=(ALL) NOPASSWD:ALL" > "/etc/sudoers.d/${ADMIN_USER}"
  chmod 0440 "/etc/sudoers.d/${ADMIN_USER}"
fi

chmod 0700 "/home/${ADMIN_USER}"

echo "antigravity-home initialized with local admin '${ADMIN_USER}' (uid=${ADMIN_UID})."
echo "Add isolated household users (uid >= 2001, no sudo) with: sudo home-add-user <username>"

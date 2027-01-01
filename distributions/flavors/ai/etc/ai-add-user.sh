#!/usr/bin/env bash
set -euo pipefail

# Provisions an isolated, unprivileged AI sandbox user (uid >= 2001, no sudo)
# with systemd linger and per-user Antigravity CLI (~/.local/bin/agy).
if [ "$(id -u)" -ne 0 ]; then
  echo "ERROR: ai-add-user must be executed as root (use: sudo ai-add-user <name>)." >&2
  exit 1
fi

if [ "$#" -ne 1 ]; then
  echo "Usage: sudo ai-add-user <username>" >&2
  exit 1
fi

USERNAME="$1"

if ! [[ "$USERNAME" =~ ^[a-z][a-z0-9_-]{1,23}$ ]]; then
  echo "ERROR: Invalid POSIX username '${USERNAME}'. Use lowercase letters, digits, '-' or '_' (2-24 chars)." >&2
  exit 1
fi

case "$USERNAME" in
  root|tupy|ubuntu|aiadmin|homeadmin|daemon|nobody|sys|sync)
    echo "ERROR: Username '${USERNAME}' is reserved." >&2
    exit 1
    ;;
esac

if id -u "$USERNAME" >/dev/null 2>&1; then
  echo "ERROR: User '${USERNAME}' already exists." >&2
  exit 1
fi

NEXT_UID=2001
while getent passwd "$NEXT_UID" >/dev/null 2>&1; do
  NEXT_UID=$((NEXT_UID + 1))
done

useradd -m -u "$NEXT_UID" -s /bin/bash "$USERNAME"
USER_HOME="/home/${USERNAME}"
mkdir -p "${USER_HOME}/projects"
chown -R "${USERNAME}:${USERNAME}" "${USER_HOME}"
chmod 0700 "${USER_HOME}"

if ! loginctl enable-linger "$USERNAME" 2>/dev/null; then
  mkdir -p /var/lib/systemd/linger
  touch "/var/lib/systemd/linger/${USERNAME}"
fi

echo "Installing official Antigravity CLI for '${USERNAME}' (uid=${NEXT_UID}, no sudo)..."
sudo -u "$USERNAME" -i bash -c 'curl -fsSL https://antigravity.google/cli/install.sh | bash'

cat <<EOF

User '${USERNAME}' provisioned successfully (uid=${NEXT_UID}, sudo=disabled, home=0700, linger=enabled).

Next step — have '${USERNAME}' sign in with THEIR OWN Google Account and register Remote Control:
  wsl -d tupynambalucas-ai -u ${USERNAME} -- bash -lc 'agy login && agy remote-control start --name "ai-${USERNAME}"'
EOF

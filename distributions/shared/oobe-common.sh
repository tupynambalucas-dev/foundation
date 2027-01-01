#!/usr/bin/env bash
set -euo pipefail

resolve_windows_profile_posix() {
  local raw_win_profile=""
  if command -v cmd.exe >/dev/null 2>&1; then
    raw_win_profile=$(cmd.exe /c "echo %USERPROFILE%" 2>/dev/null | tr -d '\r' || true)
  elif [ -x "/mnt/c/Windows/System32/cmd.exe" ]; then
    raw_win_profile=$(/mnt/c/Windows/System32/cmd.exe /c "echo %USERPROFILE%" 2>/dev/null | tr -d '\r' || true)
  fi

  if [ -z "$raw_win_profile" ]; then
    return 0
  fi

  if command -v wslpath >/dev/null 2>&1; then
    wslpath -u "$raw_win_profile" 2>/dev/null || true
    return 0
  fi

  local drive_letter rest
  drive_letter=$(printf '%s' "$raw_win_profile" | cut -c1 | tr '[:upper:]' '[:lower:]')
  rest=$(printf '%s' "$raw_win_profile" | cut -c3- | sed 's|\\|/|g')
  printf '/mnt/%s%s\n' "$drive_letter" "$rest"
}

provision_developer_account() {
  local dev_user="${1:-tupy}"
  local dev_uid="${2:-1000}"
  local dev_gid="${3:-1000}"
  local create_projects="${4:-true}"
  local dev_shell="${5:-/bin/bash}"

  if ! getent passwd "$dev_uid" >/dev/null 2>&1; then
    groupadd -g "$dev_gid" "$dev_user" 2>/dev/null || true
    useradd -u "$dev_uid" -g "$dev_gid" -m -s "$dev_shell" -G adm,cdrom,sudo,dip,plugdev,docker "$dev_user"
    echo "${dev_user} ALL=(ALL) NOPASSWD:ALL" > "/etc/sudoers.d/${dev_user}"
    chmod 0440 "/etc/sudoers.d/${dev_user}"
  fi

  local win_profile
  win_profile=$(resolve_windows_profile_posix)

  local dev_home="/home/${dev_user}"
  mkdir -p "${dev_home}/.ssh"
  if [ "$create_projects" = "true" ]; then
    mkdir -p "${dev_home}/projects/org" "${dev_home}/projects/personal"
    chmod 0700 "${dev_home}/projects"
  fi
  chmod 0700 "${dev_home}/.ssh"

  # Stage shared Windows Terminal background image into $FRAGMENT_ROOT for portable relative lookup
  if [ -n "$win_profile" ] && [ -f "/usr/lib/wsl/monygang.png" ]; then
    local wt_fragment_dir="${win_profile}/AppData/Local/Microsoft/Windows Terminal/Fragments/Microsoft.WSL"
    mkdir -p "$wt_fragment_dir" 2>/dev/null || true
    cp -f "/usr/lib/wsl/monygang.png" "${wt_fragment_dir}/monygang.png" 2>/dev/null || true
  fi

  if [ -n "$win_profile" ] && [ -d "${win_profile}/.ssh" ]; then
    find "${win_profile}/.ssh" -maxdepth 1 -type f \( -name "*ed25519*" -o -name "config" -o -name "known_hosts*" -o -name "allowed_signers" \) -exec cp {} "${dev_home}/.ssh/" \;
    chmod 0600 "${dev_home}/.ssh/"* 2>/dev/null || true
    chmod 0644 "${dev_home}/.ssh/"*.pub "${dev_home}/.ssh/config" "${dev_home}/.ssh/known_hosts" "${dev_home}/.ssh/allowed_signers" 2>/dev/null || true
  fi

  if [ -n "$win_profile" ]; then
    for gc in "${win_profile}"/.gitconfig*; do
      if [ -f "$gc" ]; then
        local gc_name
        gc_name=$(basename "$gc")
        cp "$gc" "${dev_home}/${gc_name}"
        sed -i -E "s|[A-Za-z]:/Users/[^/]*/|/home/${dev_user}/|g" "${dev_home}/${gc_name}" || true
      fi
    done
  fi

  chown -R "${dev_user}:${dev_user}" "${dev_home}"
}

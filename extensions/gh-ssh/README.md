# GitHub CLI SSH Vault Extension (`gh-ssh`)

Sovereign Go `gh` CLI extension replacing the legacy Bash menu (`platform/tools/github/services/gh`) with a focused Bounded Context tool for managing SSH keys stored in `user/ssh/` (imported via Mani workspace cascade).

## Capabilities

- **Dynamic Key Discovery**: Scans `GH_SSH_DIR` or `org/user/ssh/` (fallback `~/.ssh`) and parses structured public key comments (`<name> | <target> | <scope>`).
- **Interactive Menu (`gh ssh`)**: List keys with live `ssh-agent` status (`[CONNECTED]` / `[IDLE]`), connect/disconnect keys, open SSH sessions, create hardened Ed25519 keys (`-a 100`), and register keys on GitHub as separate `authentication` or `signing` keys.
- **Agent Mesh Key Separation**: Supports dedicated `agent-mesh_signing_ed25519` commit signing keys isolated from personal human SSH keys.

## Build & Install Locally

```bash
pnpm build
gh extension install .
gh ssh
```

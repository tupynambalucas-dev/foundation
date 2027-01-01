# gh-ssh

Precompiled GitHub CLI (`gh`) extension for interactive SSH key vault management, `ssh-agent` connect/disconnect operations, hardened Ed25519 key creation, and GitHub authentication/signing key separation.

## Installation

```bash
gh extension install tupynambalucas-dev/gh-ssh
```

## Upgrade

```bash
gh extension upgrade ssh
```

## Usage

```bash
gh ssh
gh ssh --help
gh ssh --version
```

### Command Overview

| Command                    | Description                                                                                                                            |
| :------------------------- | :------------------------------------------------------------------------------------------------------------------------------------- |
| `gh ssh`                   | Launch the interactive SSH key vault menu (list keys with live `[CONNECTED]` / `[IDLE]` status, create keys, register keys on GitHub). |
| `gh ssh list`              | Print a table of all SSH keys discovered in the vault (`GH_SSH_DIR`, `org/user/ssh`, or `~/.ssh`).                                     |
| `gh ssh connect <name>`    | Load a named SSH key into the active `ssh-agent`.                                                                                      |
| `gh ssh disconnect <name>` | Remove a named SSH key from the active `ssh-agent`.                                                                                    |
| `gh ssh --dir <path>`      | Override the default SSH vault directory for any command.                                                                              |

## Changelog

See [CHANGELOG.md](./CHANGELOG.md) and [GitHub Releases](https://github.com/tupynambalucas-dev/gh-ssh/releases) for version history and SHA-256 checksums.

## Development & Source Code

This repository is a thin distribution channel for precompiled `gh-ssh` release binaries.

All Go source code, architecture documentation, local development scripts, Pull Requests, and issue tracking live in the canonical monorepo:

- [Development README (`tupynambalucas-dev/foundation/extensions/gh-ssh`)](https://github.com/tupynambalucas-dev/foundation/blob/main/extensions/gh-ssh/README.md)

## License

Licensed under the [Apache License 2.0](./LICENSE).

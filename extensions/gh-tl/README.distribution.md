# gh-tl

Precompiled GitHub CLI (`gh`) extension for Windows 11 host readiness, cryptographic SSH onboarding, sovereign WSL2 distribution lifecycle management, and multi-harness Agent Mesh synchronization.

## Installation

```bash
gh extension install tupynambalucas-dev/gh-tl
```

## Upgrade

```bash
gh extension upgrade tl
```

## Usage

```bash
gh tl --help
gh tl --version
```

### Command Overview

| Command                       | Description                                                                                                            |
| :---------------------------- | :--------------------------------------------------------------------------------------------------------------------- |
| `gh tl onboard`               | Generate hardened Ed25519 SSH keys, register them on GitHub, and configure isolated `~/.gitconfig-tupynambalucas-dev`. |
| `gh tl verify`                | Run pre-flight cryptographic and Git identity verification gates.                                                      |
| `gh tl host prepare`          | Configure Windows Registry `DistributionListUrlAppend` federation, `.wslconfig`, and Windows Terminal profile staging. |
| `gh tl host verify`           | Validate all Windows 11 host readiness gates (including WSL2 and Cloudflare CLI).                                      |
| `gh tl distro list`           | Inspect available distributions from the `ModernDistributions` catalog.                                                |
| `gh tl distro status`         | Check installed sovereign WSL2 distributions and runtime status.                                                       |
| `gh tl distro install <name>` | Download, verify SHA-256 integrity, and install a WSL2 distribution natively.                                          |
| `gh tl mesh init`             | Initialize a deterministic `.agent-mesh.json` lockfile for the workspace.                                              |
| `gh tl mesh sync`             | Stage and synchronize Agent Mesh plugin packs across supported AI harnesses.                                           |
| `gh tl mesh doctor`           | Diagnose Agent Mesh installation and harness readiness.                                                                |

## Changelog

See [CHANGELOG.md](./CHANGELOG.md) and [GitHub Releases](https://github.com/tupynambalucas-dev/gh-tl/releases) for version history and SHA-256 checksums.

## Development & Source Code

This repository is a thin distribution channel for precompiled `gh-tl` release binaries.

All Go source code, architecture documentation, local development scripts, Pull Requests, and issue tracking live in the canonical monorepo:

- [Development README (`tupynambalucas-dev/foundation/extensions/gh-tl`)](https://github.com/tupynambalucas-dev/foundation/blob/main/extensions/gh-tl/README.md)

## License

Licensed under the [Apache License 2.0](./LICENSE).

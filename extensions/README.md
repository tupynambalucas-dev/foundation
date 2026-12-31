# Developer CLI Extensions (`foundation/extensions`)

Layer-2 bounded context hosting sovereign developer CLI extensions and workflow accelerators for `tupynambalucas-dev`. Source code, tests, and CI live centrally here, while precompiled releases are distributed automatically to thin `tupynambalucas-dev/gh-*` repositories.

---

## 1. Packages

| Package       | Scope                                   | Documentation                            | Agent Context                            | Distribution Repository                                                     | Responsibility                                                                                                            |
| :------------ | :-------------------------------------- | :--------------------------------------- | :--------------------------------------- | :-------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------ |
| **`gh-tl/`**  | `@tupynambalucas-dev/foundation-gh-tl`  | [`gh-tl/README.md`](./gh-tl/README.md)   | [`gh-tl/AGENTS.md`](./gh-tl/AGENTS.md)   | [`tupynambalucas-dev/gh-tl`](https://github.com/tupynambalucas-dev/gh-tl)   | Cross-platform Go CLI (`tl` / `gh tl`) for cryptographic onboarding, host readiness, WSL2 lifecycle, and Agent Mesh sync. |
| **`gh-ssh/`** | `@tupynambalucas-dev/foundation-gh-ssh` | [`gh-ssh/README.md`](./gh-ssh/README.md) | [`gh-ssh/AGENTS.md`](./gh-ssh/AGENTS.md) | [`tupynambalucas-dev/gh-ssh`](https://github.com/tupynambalucas-dev/gh-ssh) | Interactive SSH key vault and GitHub authentication/signing key Go CLI extension (`gh ssh`).                              |

---

## 2. Installation & Local Development

### Install Precompiled Extensions (Workstations)

```bash
gh extension install tupynambalucas-dev/gh-tl
gh extension install tupynambalucas-dev/gh-ssh
gh extension upgrade --all
```

### Local Development Install (From Source)

```bash
cd extensions/gh-tl && pnpm build && gh extension install .
cd extensions/gh-ssh && pnpm build && gh extension install .
```

---

## 3. Governance & Context

- [Root Monorepo README](../README.md)
- [Extensions Context Router](./AGENTS.md)
- [License](../LICENSE): Apache License 2.0

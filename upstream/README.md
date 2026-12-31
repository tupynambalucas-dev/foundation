# Foundation Upstream Reference Mirrors (`foundation/upstream/`)

Declarative, read-only mirror catalog for official Microsoft upstream repositories (WSL2, WSLg, WSL2 Linux Kernel, and Windows Terminal) used as primary source-of-truth references for `foundation/distributions/` and `foundation/virtualization/`.

---

## 1. Architecture & Isolation Model

- **On-Demand Clones (Git-Ignored)**: Cloned mirrors under `wsl/` and `terminal/` are strictly excluded by [`.gitignore`](./.gitignore) (zero `160000` gitlinks, zero bloat in `tupynambalucas-dev/foundation`).
- **Search & Agent Discovery**: [`.ignore`](./.ignore) and [`.rgignore`](./.rgignore) explicitly re-enable `!wsl/**` and `!terminal/**` for `ripgrep` and Antigravity `@` file references, while VS Code workspaces exclude `**/upstream/{wsl,terminal}/**` from file watchers and global search.
- **Read-Only Enforcement**: Running `setup` configures `remote.origin.pushurl=DISABLED` on every cloned mirror and enforces sparse-checkout (`Microsoft/` and `Documentation/`) on `WSL2-Linux-Kernel`.

---

## 2. Managed Upstream Catalog

| Key             | Local Path                  | Upstream Repository                                  | Tags                               | Clone Strategy                                             |
| :-------------- | :-------------------------- | :--------------------------------------------------- | :--------------------------------- | :--------------------------------------------------------- |
| `wsl-docs`      | `wsl/docs/WSL`              | `https://github.com/MicrosoftDocs/WSL.git`           | `upstream`, `wsl`, `docs`          | Shallow (`--depth 1 --single-branch`)                      |
| `wsl-src`       | `wsl/src/WSL`               | `https://github.com/microsoft/WSL.git`               | `upstream`, `wsl`, `src`           | Shallow (`--depth 1 --single-branch`)                      |
| `wslg-src`      | `wsl/src/wslg`              | `https://github.com/microsoft/wslg.git`              | `upstream`, `wsl`, `src`           | Shallow (`--depth 1 --single-branch`)                      |
| `wsl2-kernel`   | `wsl/src/WSL2-Linux-Kernel` | `https://github.com/microsoft/WSL2-Linux-Kernel.git` | `upstream`, `wsl`, `src`, `sparse` | Shallow + blobless sparse (`Microsoft/`, `Documentation/`) |
| `terminal-docs` | `terminal/docs/terminal`    | `https://github.com/MicrosoftDocs/terminal.git`      | `upstream`, `terminal`, `docs`     | Shallow (`--depth 1 --single-branch`)                      |
| `terminal-src`  | `terminal/src/terminal`     | `https://github.com/microsoft/terminal.git`          | `upstream`, `terminal`, `src`      | Shallow (`--depth 1 --single-branch`)                      |

---

## 3. Usage (Zero `cd` Required)

From the `foundation/` root (via `Makefile` or direct `mani -c`):

```bash
# Clone all mirrors (or filter by tag)
make upstream-sync
mani -c upstream/mani.yaml sync --parallel --tags wsl

# Enforce pushurl=DISABLED and sparse-checkout rules
mani -c upstream/mani.yaml run setup

# Fast-update all locally cloned mirrors
make upstream-update

# Inspect active branches and latest upstream commits
make upstream-overview
```

From the parent `org/` root, invoke `mani run upstream-sync`, `mani run upstream-setup`, `mani run upstream-update`, and `mani run upstream-overview`.

---

## 4. Navigation

- [Context Router (`AGENTS.md`)](./AGENTS.md)
- [Foundation Root (`../README.md`)](../README.md)

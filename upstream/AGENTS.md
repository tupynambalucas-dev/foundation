<context-hierarchy>
  <parent src="../AGENTS.md" type="global-rules" />
</context-hierarchy>

# Upstream Reference Mirrors (`foundation/upstream/`)

Layer-2 bounded context router for read-only official Microsoft upstream reference mirrors (WSL, WSLg, WSL2 Linux Kernel, and Windows Terminal) orchestrated declaratively via [`mani.yaml`](./mani.yaml).

## Verification Commands (Commands-First)

```bash
# Run directly from foundation/ root (or via make upstream-*)
mani -c upstream/mani.yaml check
mani -c upstream/mani.yaml sync --parallel
mani -c upstream/mani.yaml run setup
mani -c upstream/mani.yaml run overview
```

## Architectural Boundaries & Guardrails

- **Read-Only Mirrors**: Every cloned repository under `wsl/` and `terminal/` MUST keep `remote.origin.pushurl=DISABLED` (`mani -c upstream/mani.yaml run setup`) and MUST NEVER be edited or pushed to.
- **Git Isolation & Local Indexing Triad**:
  - [`.gitignore`](./.gitignore) ignores `wsl/` and `terminal/` so `foundation/` stays clean with zero `160000` gitlinks.
  - [`.ignore`](./.ignore) and [`.rgignore`](./.rgignore) un-ignore `!wsl/**` and `!terminal/**` so `ripgrep` and Antigravity `@` mentions can inspect official upstream docs and source on demand.
  - `sync_gitignore: false` is mandatory in [`mani.yaml`](./mani.yaml).
- **Root Aggregation**: Consumed without duplication by [`../../upstream/mani.yaml`](../../upstream/mani.yaml) via `import: [../foundation/upstream/mani.yaml]`.
- **3-Layer Ceiling**: Never create `AGENTS.md` files inside `wsl/`, `terminal/`, or cloned upstream trees.

## Navigation

- [Upstream Catalog & Usage (`README.md`)](./README.md)
- [Foundation Root Router (`../AGENTS.md`)](../AGENTS.md)

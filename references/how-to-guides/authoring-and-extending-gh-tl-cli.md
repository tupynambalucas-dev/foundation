# Authoring and Extending `gh-tl` CLI Domains

How-to guide for adding or evolving feature domains inside `foundation/extensions/gh-tl/` (`module github.com/tupynambalucas-dev/foundation/extensions/gh-tl`).

---

## Unidirectional Layering Rules

1. **`cmd/`**: Only CLI entrypoint (`cmd/tl/main.go`) and Cobra command registration (`cmd/root.go`).
2. **`domains/<feature>/`**: Command definitions (`onboard`, `host`, `distro`, `mesh`) accepting interfaces from `internal/contracts/`. Never import sibling `domains/*` packages directly, and never declare mutable package-level flag globals.
3. **`internal/*`**: Stateless infrastructure adapters (`config`, `contracts`, `git`, `github`, `mesh`, `ssh`, `ui`, `wsl`). Never import `domains/*` or `cmd/*`.

## Adding a Domain Command

1. Declare minimal segregated interfaces in `extensions/gh-tl/internal/contracts/interfaces.go`.
2. Implement the production adapter under `extensions/gh-tl/internal/<adapter>/`.
3. Create `extensions/gh-tl/domains/<feature>/<feature>.go` using `ui.PrintHeader(...)`, `ui.PrintInfo(...)`, `ui.PrintPass(...)`, `ui.PrintWarn(...)`, and `ui.PrintFail(...)`.
4. Return a non-nil `error` whenever a verification or mutation gate fails.
5. Register `New<Feature>Cmd()` in `extensions/gh-tl/cmd/root.go` and add deterministic mock tests in `<feature>_test.go`.

## Verification

```bash
pnpm --filter @tupynambalucas-dev/foundation-gh-tl lint
pnpm --filter @tupynambalucas-dev/foundation-gh-tl test
pnpm --filter @tupynambalucas-dev/foundation-gh-tl build
```

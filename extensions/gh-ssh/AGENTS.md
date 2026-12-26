<context-hierarchy>
  <parent src="../../AGENTS.md" type="global-rules" />
  <parent src="../AGENTS.md" type="bounded-context-rules" />
</context-hierarchy>

# GitHub CLI SSH Extension (`gh-ssh`)

Layer-3 context router for `foundation/extensions/gh-ssh`, a sovereign Go `gh` CLI extension managing the `user/ssh/` key vault, `ssh-agent` connect/disconnect lifecycle, interactive Ed25519 key creation, and GitHub Authentication vs. Signing key registration.

## Verification Commands (Commands-First)

```bash
go mod tidy
go vet ./...
go test -v ./...
pnpm build
```

## Architecture

- `cmd/gh-ssh/`: Cobra CLI entrypoint (`gh ssh`, `gh ssh list`, `gh ssh connect`, `gh ssh disconnect`).
- `domains/menu/`: Interactive terminal menu preserving the organizational DevOps banner style.
- `internal/vault/`: Dynamic `user/ssh/` discovery (Mani cascade) and structured comment parsing (`<name> | <target> | <scope>`).
- `internal/sshops/`: `ssh-keygen`, `ssh-add`, `ssh`, and `gh ssh-key add --type authentication|signing` adapters.
- `internal/ui/`: ANSI terminal decoration using `github.com/cli/go-gh/v2/pkg/term`.

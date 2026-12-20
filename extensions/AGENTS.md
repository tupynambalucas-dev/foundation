<context-hierarchy>
  <parent src="../AGENTS.md" type="monorepo-root-rules" />
  <system-instruction>
    AGENT: You are operating within the Developer CLI Extensions Bounded Context (foundation/extensions). This subsystem houses sovereign CLI extensions (such as gh-tl).
  </system-instruction>
</context-hierarchy>

# Developer CLI Extensions Bounded Context Agent Context Router

Governs modular developer CLI extensions maintained by `tupynambalucas-dev`.

## Verification Commands (Commands-First)

```bash
cd extensions/gh-tl && go vet ./... && go test -v ./...
```

## Navigation

| Extension    | Router                                   | Documentation                            | Responsibility                                                       |
| :----------- | :--------------------------------------- | :--------------------------------------- | :------------------------------------------------------------------- |
| **`gh-tl`**  | [`gh-tl/AGENTS.md`](./gh-tl/AGENTS.md)   | [`gh-tl/README.md`](./gh-tl/README.md)   | Multi-platform GitHub CLI extension (Go).                            |
| **`gh-ssh`** | [`gh-ssh/AGENTS.md`](./gh-ssh/AGENTS.md) | [`gh-ssh/README.md`](./gh-ssh/README.md) | Interactive SSH key vault & GitHub signing key extension (`gh ssh`). |

<context-hierarchy>
  <parent src="../../AGENTS.md" type="global-rules" />
  <parent src="../AGENTS.md" type="bounded-context-rules" />
  <system-instruction>
    AGENT: You are operating in the Go Token Broker package (foundation/identity/broker). If you have not read "../../AGENTS.md" and "../AGENTS.md" in this session, stop now and read them before proceeding. Global and subsystem constraints are mandatory.
  </system-instruction>
</context-hierarchy>

# Go Token Broker Agent Context Router (`foundation/identity/broker`)

Layer-3 context router for the standalone Go Security Token Service (`foundation/identity/broker/`), which mints ephemeral, down-scoped 60-minute GitHub App Installation Access Tokens (IATs) for CI/CD runners and local Agent Mesh MCP servers.

## Verification Commands (Commands-First)

```bash
# Static analysis, unit tests, and binary compilation (run inside identity/broker)
cd identity/broker
go vet ./...
go test -v ./...
go build ./cmd/broker
```

## Architectural Boundaries & Ubiquitous Language

- **Standalone Go Module**: Encapsulated [`go.mod`](./go.mod) / `go.sum` inside `identity/broker/` (Clean Root invariant; never hoist `go.mod` to repo root).
- **Policy-as-Code (`config/policies.yaml`)**: Maps caller subjects (`agent:mcp-github-governance`, `agent:mcp-github-delivery`, `agent:mcp-github-guardian`, GitHub OIDC workflows) to exact GitHub App tiers, target repositories, and down-scoped permission ceilings.
- **Strict Tier Isolation (No Privilege Escalation)**: Requests for `org-manager` (Tier 1), `automation` (Tier 2A), or `guardian` (Tier 2B) are strictly isolated and NEVER fall back across privilege tiers.
- **In-Memory Token Cache**: `sync.RWMutex` cache with 55-minute TTL (GitHub IATs expire at 60 minutes) to minimize GitHub API token-minting calls.

## Navigation Table (Package Entrypoints)

|  Layer  | Structural Unit                            | Documentation / Source                           | Responsibility                                                              |
| :-----: | :----------------------------------------- | :----------------------------------------------- | :-------------------------------------------------------------------------- |
|  **3**  | **Package Docs (`README.md`)**             | [`README.md`](./README.md)                       | Architecture, policy schema, and local startup runbook.                     |
| **Src** | **HTTP Entrypoint (`cmd/broker/`)**        | [`cmd/broker/`](./cmd/broker/)                   | Go STS server, OIDC JWKS verification, RS256 App JWT signer, and IAT cache. |
| **Cfg** | **Policy Matrix (`config/policies.yaml`)** | [`config/policies.yaml`](./config/policies.yaml) | Authoritative caller-to-tier and repository permission policy definitions.  |
| **Ops** | **Local Launcher (`scripts/`)**            | [`scripts/`](./scripts/)                         | Infisical-injected local loopback startup scripts (`127.0.0.1`).            |

## Operational & Security Guardrails

- **CodeQL `go/clear-text-logging`**: NEVER log raw `Authorization` headers, OIDC tokens, raw caller-supplied subjects, or RSA private keys. Log strictly server-side resolved `policy.Subject`, target `tier`, and repository count (`[AUDIT-ISSUED]`).
- **Constant-Time Auth**: Local callers authenticate via constant-time `TOKEN_BROKER_API_KEY` + `X-Caller-ID`; CI callers authenticate via RS256 OIDC JWT verified against GitHub's live JWKS.
- **Local Loopback Bind**: Always bind local developer instances strictly to `127.0.0.1`; never bind to `0.0.0.0` on workstations.
- **Zero Disk Keys**: GitHub App RSA `.pem` keys MUST be injected in memory via Infisical Cloud (`infisical run -- ...`) and never persisted to disk.

## Required Skills

- **Identity Plugin (`@tupynambalucas-dev/plugin-identity`)**: `token-broker-operator`, `github-app-operator`.
- **Secrets Plugin (`@tupynambalucas-dev/plugin-secrets`)**: `infisical-vault-operator`, `infisical-cli-runtime`.

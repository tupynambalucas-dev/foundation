<context-hierarchy>
  <parent src="../AGENTS.md" type="global-rules" />
  <system-instruction>
    AGENT: You are operating in the Machine Identities & Portal bounded context (foundation/identity). If you have not read "../AGENTS.md" in this session, stop now and read it before proceeding. Global and repository constraints are mandatory.
  </system-instruction>
</context-hierarchy>

# Machine Identities & Portal Bounded Context Agent Context Router

Layer-2 context router for `foundation/identity/`, orchestrating the declarative multi-provider app catalog (`apps/`), the Go Token Broker STS (`broker/`), and the Cloudflare Workers Identity Portal (`portal/{core,web,api}/` -> `identity-portal.tupynambalucas.dev`).

## Verification Commands (Commands-First)

```bash
# Regenerate multi-provider registry and build portal core + SSG web frontend
pnpm --filter @tupynambalucas-dev/identity-portal-core build
pnpm --filter @tupynambalucas-dev/identity-portal-web build

# Validate Cloudflare Worker API (unit tests + TypeScript)
pnpm --filter @tupynambalucas-dev/identity-portal-api test
pnpm --filter @tupynambalucas-dev/identity-portal-api typecheck

# Validate Go Token Broker STS
cd identity/broker && go vet ./... && go test -v ./...
```

## Architectural Boundaries & Ubiquitous Language

- **5 Layer-3 Sovereign Units**: `apps/` (schema-validated declarative SSOT catalog for `github`, `gcloud`, `discord`, `meta`), `broker/` (Go STS), `portal/core/` (Zod v4 contracts & codegen), `portal/web/` (React 19 SSG/SPA), and `portal/api/` (Cloudflare Worker + Workflows).
- **Context Isolation**: Provider-specific manifest schemas, immutable IDs, permission bitfields, and 3-File App Anatomy rules reside in [`apps/AGENTS.md`](./apps/AGENTS.md) so Go/Web agents do not pay context overhead for manifest minutiae.
- **Strict 3-Layer Ceiling**: `portal/` (empty grouping folder) and Layer-4+ leaf app folders (`apps/<provider>/<slug>/`) MUST NOT declare `AGENTS.md`.

## Navigation Table (Layer 3 Sovereign Units)

| Layer | Structural Unit                  | Context Router                                     | Documentation                                      | Responsibility                                                                       |
| :---: | :------------------------------- | :------------------------------------------------- | :------------------------------------------------- | :----------------------------------------------------------------------------------- |
| **3** | **App Catalog (`apps/`)**        | [`apps/AGENTS.md`](./apps/AGENTS.md)               | [`apps/README.md`](./apps/README.md)               | Declarative GitHub, Google Cloud, Discord, and Meta 3-file app specs.                |
| **3** | **Go Token Broker (`broker/`)**  | [`broker/AGENTS.md`](./broker/AGENTS.md)           | [`broker/README.md`](./broker/README.md)           | Go STS vending down-scoped 1h GitHub IATs with OIDC JWKS.                            |
| **3** | **Portal Core (`portal/core/`)** | [`portal/core/AGENTS.md`](./portal/core/AGENTS.md) | [`portal/core/README.md`](./portal/core/README.md) | Zod v4 SSOT schemas and generated multi-provider app registry.                       |
| **3** | **Portal Web (`portal/web/`)**   | [`portal/web/AGENTS.md`](./portal/web/AGENTS.md)   | [`portal/web/README.md`](./portal/web/README.md)   | React 19 + Vite + FSD SSG portal (`identity-portal.tupynambalucas.dev`).             |
| **3** | **Portal API (`portal/api/`)**   | [`portal/api/AGENTS.md`](./portal/api/AGENTS.md)   | [`portal/api/README.md`](./portal/api/README.md)   | Cloudflare Worker, 7-Gate `PrGateEvaluatorWorkflow`, Drift & Discord Auto-Reconcile. |

## Operational & Security Guardrails

- NEVER commit `.pem` keys, webhook secrets, Service Account JSON, or bot tokens; resolve via Infisical Cloud or Cloudflare Worker Secrets.
- NEVER edit `portal/core/src/registry.generated.ts` manually; modify `apps/<provider>/<slug>/{manifest.json,description.md}` and run `pnpm --filter @tupynambalucas-dev/identity-portal-core build`.
- NEVER invoke `.bind()` on Cloudflare Workers `RpcStub` bindings (`this.env.NOTIFICATIONS.dispatchAlert`).

## Architectural Plans & Dual-Storage Matrix

- Active and completed identity architectural plans reside under `../.agents/plans/{pending,completed}/` in `pt-BR` and MUST stay mirrored in Dual-Storage (`<appDataDir>/brain/<conversation-id>/<slug>/`).

## Required Skills

- **Identity Plugin (`@tupynambalucas-dev/plugin-identity`)**: `app-manifest-architect`, `github-app-operator`, `discord-app-operator`, `gcloud-app-operator`, `identity-portal-dev`, `identity-pr-gates`, `token-broker-operator`.
- **Meta, Cloudflare & Secrets Plugins**: `meta-app-architect`, `workers-best-practices`, `wrangler`, `cloudflare-one`, `infisical-vault-operator`.

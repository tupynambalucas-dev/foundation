<context-hierarchy>
  <parent src="../AGENTS.md" type="global-rules" />
</context-hierarchy>

# Machine Identities & Portal Bounded Context Agent Context Router

Layer-2 context router for `foundation/identity/`, orchestrating the declarative multi-provider app catalog (`apps/`) and the Cloudflare Workers Identity Portal (`portal/{core,web,api}/` -> `identity-portal.tupynambalucas.dev`).

## Verification Commands (Commands-First)

```bash
# Regenerate multi-provider registry and build portal core + SSG web frontend
pnpm --filter @tupynambalucas-dev/identity-portal-core build
pnpm --filter @tupynambalucas-dev/identity-portal-web build

# Validate Cloudflare Worker API & Directory Reconciler
pnpm --filter @tupynambalucas-dev/identity-portal-api test
pnpm --filter @tupynambalucas-dev/identity-portal-api typecheck
node --test identity/directory/sync-groups.test.mjs
```

## Architectural Boundaries & Ubiquitous Language

- **5 Layer-3 Sovereign Units**: `apps/` (schema-validated declarative SSOT catalog for `github`, `gcloud`, `discord`, `meta`), `directory/` (keyless OIDC GitHub Teams -> Cloud Identity Groups reconciler), `portal/core/` (Zod v4 contracts, compliance documents & codegen), `portal/web/` (React 19 SSG/SPA), and `portal/api/` (Cloudflare Worker + Workflows).
- **Ephemeral Token Governance**: CI workflows mint short-lived tokens natively via `actions/create-github-app-token`; edge workflows mint repository-scoped IATs via Web Crypto (`portal/api/src/github/jwt.ts`); local MCP servers resolve keys in memory via Infisical CLI. The legacy Go Token Broker (`broker/`) was decommissioned per ADR `references/explanation/identity-architecture-and-sts-decision.md`.
- **Context Isolation**: Provider-specific manifest schemas, immutable IDs, permission bitfields, and 3-File App Anatomy rules reside in [`apps/AGENTS.md`](./apps/AGENTS.md).
- **Strict 3-Layer Ceiling**: `portal/` (empty grouping folder) and Layer-4+ leaf app folders (`apps/<provider>/<slug>/`) MUST NOT declare `AGENTS.md`.

## Navigation Table (Layer 3 Sovereign Units)

| Layer | Structural Unit                   | Context Router                                     | Documentation                                      | Responsibility                                                                       |
| :---: | :-------------------------------- | :------------------------------------------------- | :------------------------------------------------- | :----------------------------------------------------------------------------------- |
| **3** | **App Catalog (`apps/`)**         | [`apps/AGENTS.md`](./apps/AGENTS.md)               | [`apps/README.md`](./apps/README.md)               | Declarative GitHub, Google Cloud, Discord, and Meta 3-file app specs.                |
| **3** | **Directory Sync (`directory/`)** | [`directory/AGENTS.md`](./directory/AGENTS.md)     | [`directory/README.md`](./directory/README.md)     | Keyless OIDC GitOps reconciler syncing GitHub Teams to Cloud Identity Free Groups.   |
| **3** | **Portal Core (`portal/core/`)**  | [`portal/core/AGENTS.md`](./portal/core/AGENTS.md) | [`portal/core/README.md`](./portal/core/README.md) | Zod v4 SSOT schemas, compliance docs, and generated multi-provider app registry.     |
| **3** | **Portal Web (`portal/web/`)**    | [`portal/web/AGENTS.md`](./portal/web/AGENTS.md)   | [`portal/web/README.md`](./portal/web/README.md)   | React 19 + Vite + FSD SSG portal (`identity-portal.tupynambalucas.dev`).             |
| **3** | **Portal API (`portal/api/`)**    | [`portal/api/AGENTS.md`](./portal/api/AGENTS.md)   | [`portal/api/README.md`](./portal/api/README.md)   | Cloudflare Worker, 7-Gate `PrGateEvaluatorWorkflow`, Drift & Discord Auto-Reconcile. |

## Operational & Security Guardrails

- NEVER commit `.pem` keys, webhook secrets, Service Account JSON, or bot tokens; resolve via Infisical Cloud or Cloudflare Worker Secrets.
- NEVER edit `portal/core/src/registry.generated.ts` manually; modify `apps/<provider>/<slug>/{manifest.json,description.md}` and run `pnpm --filter @tupynambalucas-dev/identity-portal-core build`.
- NEVER invoke `.bind()` on Cloudflare Workers `RpcStub` bindings (`this.env.NOTIFICATIONS.dispatchAlert`).

## Required Skills

- **Identity Plugin (`@tupynambalucas-dev/plugin-identity`)**: `app-manifest-architect`, `github-app-operator`, `discord-app-operator`, `gcloud-app-operator`, `identity-portal-dev`, `identity-pr-gates`.
- **Meta, Cloudflare & Secrets Plugins**: `meta-app-architect`, `workers-best-practices`, `wrangler`, `cloudflare-one`, `infisical-vault-operator`.

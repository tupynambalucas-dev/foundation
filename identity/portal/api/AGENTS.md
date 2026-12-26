<context-hierarchy>
  <parent src="../../../AGENTS.md" type="global-rules" />
  <parent src="../../AGENTS.md" type="bounded-context-rules" />
  <system-instruction>
    AGENT: You are operating in @tupynambalucas-dev/identity-portal-api (foundation/identity/portal/api). If you have not read "../../../AGENTS.md" and "../../AGENTS.md" in this session, stop now and read them before proceeding. Global and subsystem constraints are mandatory.
  </system-instruction>
</context-hierarchy>

# Identity Portal API Agent Context Router (`@tupynambalucas-dev/identity-portal-api`)

Layer-3 context router for `@tupynambalucas-dev/identity-portal-api`, the Cloudflare Workers + Workflows edge runtime powering `tupynambalucas-identity-portal` (`https://identity-portal.tupynambalucas.dev`), 7-Gate autonomous PR approval, Zero Trust Manifest Flow, and multi-provider drift reconciliation.

## Verification Commands (Commands-First)

```bash
# Run unit test suite (node:test via tsx) and TypeScript verification
pnpm --filter @tupynambalucas-dev/identity-portal-api test
pnpm --filter @tupynambalucas-dev/identity-portal-api typecheck

# Regenerate Cloudflare Env types after editing wrangler.jsonc
pnpm --filter @tupynambalucas-dev/identity-portal-api cf-typegen

# Run on-demand Discord metadata reconciliation CLI
pnpm --filter @tupynambalucas-dev/identity-portal-api reconcile:discord
```

## Architectural Boundaries & Ubiquitous Language

- **Cloudflare Worker Entrypoint (`src/worker.ts`)**: Routes `/api/health`, `/api/apps/status`, `POST /api/turnstile/verify` (Cloudflare Turnstile Siteverify), `/api/github/{provision,callback}` (fail-closed Cloudflare Access), `/api/admin/drift`, `/api/admin/apps/:slug/drift`, `/api/admin/apps/:provider/:slug/manifest.json` (Access-protected compiled provider manifest), `/webhooks/github` (`pull_request`, `check_suite`, `check_run`, `installation*`), `scheduled` daily drift cron, and falls back to Static Assets (`../web/dist`).
- **Durable 7-Gate PR Approval (`src/workflows/pr-gate-evaluator.ts`)**: `PrGateEvaluatorWorkflow` evaluates all 7 Enterprise Quality Gates (CI, SSH signatures, immutable Bot/Human ID RBAC, security alerts, Conventional Commits + Zero-Emoji, Head SHA idempotency, bot file confinement) and submits formal `APPROVE` reviews as `@tupynambalucas-org-guardian[bot]` (`Bot User ID: 362146655`).
- **Zero Trust Manifest Flow (`src/github/{provision,callback}.ts`)**: Protected by Cloudflare Access (`/api/github/*`, `/api/admin/*`), verifies `Cf-Access-Jwt-Assertion` via JWKS + stateless HMAC `state`, auto-creates Infisical folders (`src/infisical/client.ts`), discards `.pem` and `client_secret` in memory when `authentication !== 'private-key'` (keyless OIDC apps), and upserts credentials directly into Infisical Cloud without writing `.pem` keys to disk.
- **Drift Detection & Auto-Reconcile**: Compares live GitHub (`GET /app` and keyless `GET /orgs/{org}/installations`) and Discord (`GET /applications/@me`) metadata against `@tupynambalucas-dev/identity-apps` SSOT; auto-reconciles safe fields (`PATCH /app/hook/config`, `PATCH /applications/@me`) and dispatches zero-leakage alerts via Cloudflare RPC Service Binding (`this.env.NOTIFICATIONS.dispatchAlert`).

## Navigation Table (Package Entrypoints)

|  Layer  | Structural Unit                         | Documentation / Source                                                       | Responsibility                                                                                       |
| :-----: | :-------------------------------------- | :--------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------- |
|  **3**  | **Package Docs (`README.md`)**          | [`README.md`](./README.md)                                                   | Endpoint catalog, Cloudflare bindings, secrets, and deployment flow.                                 |
| **Src** | **Worker Entrypoint (`src/worker.ts`)** | [`src/worker.ts`](./src/worker.ts)                                           | HTTP router, Cloudflare Access fail-closed guards, and `scheduled` cron handler.                     |
| **Src** | **7-Gate Workflow (`src/workflows/`)**  | [`src/workflows/pr-gate-evaluator.ts`](./src/workflows/pr-gate-evaluator.ts) | Durable `PrGateEvaluatorWorkflow` and Discord PR/security alert notifications.                       |
| **Cfg** | **Worker Config (`wrangler.jsonc`)**    | [`wrangler.jsonc`](./wrangler.jsonc)                                         | Assets directory (`../web/dist`), Workflows binding, `NOTIFICATIONS` RPC binding, and cron triggers. |

## Operational & Security Guardrails

- ALWAYS run `pnpm --filter @tupynambalucas-dev/identity-portal-api cf-typegen` whenever bindings change in [`wrangler.jsonc`](./wrangler.jsonc).
- NEVER invoke `.bind()` on Cloudflare Workers `RpcStub` bindings; call `this.env.NOTIFICATIONS.dispatchAlert(...)` directly (binding `.bind()` throws at runtime in `workerd`).
- NEVER return tokens or private keys from `step.do()` in Cloudflare Workflows; sanitize Workflow Instance IDs to `^[a-zA-Z0-9_][a-zA-Z0-9-_]*$` (max 100 chars) for dotfile repos (`.github`, `.github-private`).
- NEVER add React/Vite browser dependencies to `portal/api/`.

## Required Skills

- **Identity Plugin (`@tupynambalucas-dev/plugin-identity`)**: `identity-portal-dev`, `identity-pr-gates`, `app-manifest-architect`, `discord-app-operator`.
- **Cloudflare & Comms Plugins**: `wrangler`, `workers-best-practices`, `cloudflare-one`, `turnstile-spin`, `edge-notifications-operator`.

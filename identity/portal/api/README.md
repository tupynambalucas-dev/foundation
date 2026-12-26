# Identity Portal API (`@tupynambalucas-dev/identity-portal-api`)

Cloudflare Workers + Durable Workflows edge API (`tupynambalucas-identity-portal`) serving `https://identity-portal.tupynambalucas.dev`, fail-closed Zero Trust Manifest Flow provisioning, 7-Gate autonomous PR approval (`PrGateEvaluatorWorkflow`), Turnstile Siteverify, and multi-provider drift detection & reconciliation.

---

## 1. Endpoints & Handlers

| Endpoint / Trigger            | Method / Type | Protection                    | Purpose                                                                                                                             |
| :---------------------------- | :------------ | :---------------------------- | :---------------------------------------------------------------------------------------------------------------------------------- |
| `/api/health`                 | `GET`         | Public                        | Worker liveness check.                                                                                                              |
| `/api/apps/status`            | `GET`         | Public (60s edge cache)       | Live GitHub and Discord app alignment summary.                                                                                      |
| `/api/turnstile/verify`       | `POST`        | Cloudflare Turnstile          | Server-side Turnstile Siteverify validation.                                                                                        |
| `/api/github/provision`       | `GET`         | Fail-closed Cloudflare Access | Auto-submitting HTML Manifest Flow form with CSRF HMAC state.                                                                       |
| `/api/github/callback`        | `GET`         | Fail-closed Cloudflare Access | Converts manifest code and upserts keys directly into Infisical Cloud.                                                              |
| `/api/admin/drift`            | `GET`         | Fail-closed Cloudflare Access | Full cross-provider drift report.                                                                                                   |
| `/api/admin/apps/:slug/drift` | `GET`         | Fail-closed Cloudflare Access | Single-app drift report by immutable ID.                                                                                            |
| `/webhooks/github`            | `POST`        | `X-Hub-Signature-256` HMAC    | Evaluates `pull_request`, `check_suite`, `check_run` via `PR_GATE_WORKFLOW`; routes `installation*` alerts via `NOTIFICATIONS` RPC. |
| `scheduled` cron              | Daily Cron    | Internal                      | Auto-reconciles safe GitHub/Discord fields and dispatches zero-leakage drift pointers via `NOTIFICATIONS` RPC.                      |

---

## 2. Architecture & Bindings

- **Worker Entrypoint**: [`src/worker.ts`](./src/worker.ts)
- **Durable Workflow**: [`src/workflows/pr-gate-evaluator.ts`](./src/workflows/pr-gate-evaluator.ts) (`PrGateEvaluatorWorkflow`, hydrates PR metadata automatically on `check_suite`/`check_run` re-triggers)
- **Cloudflare Bindings (`wrangler.jsonc`)**: `ASSETS` (`../web/dist`), `PR_GATE_WORKFLOW`, and `NOTIFICATIONS` RPC Service Binding (`tupynambalucas-communications-notifications`).
- **Local Secrets Template**: [`.dev.vars.example`](./.dev.vars.example)

---

## 3. Development Scripts

```bash
pnpm --filter @tupynambalucas-dev/identity-portal-api test
pnpm --filter @tupynambalucas-dev/identity-portal-api typecheck
pnpm --filter @tupynambalucas-dev/identity-portal-api cf-typegen
pnpm --filter @tupynambalucas-dev/identity-portal-api reconcile:discord
```

---

## 4. Governance & Context

- [Identity Subsystem README](../../README.md)
- [Portal API Context Router](./AGENTS.md)
- [License](../../../LICENSE): Apache License 2.0

# Machine Identities, Token Broker & Identity Portal (`foundation/identity`)

Sovereign Layer-2 bounded context consolidating multi-provider declarative app manifests (`github`, `gcloud`, `discord`, `meta`), corporate compliance policies, the Go Token Broker STS, and the modular Cloudflare Workers Identity Portal (`identity-portal.tupynambalucas.dev`).

---

## 1. Overview

`foundation/identity/` provides the authoritative control plane for machine-to-machine authentication, multi-provider identity governance, and automated Pull Request verification across `tupynambalucas-dev`:

- **Zero-Disk-PEM Provisioning**: GitHub Apps are provisioned via Zero Trust Manifest Flow (`https://identity-portal.tupynambalucas.dev/api/github/provision`), converting RSA keys to Base64 in memory and upserting directly into Infisical Cloud (`/governance`, `/delivery`, `/protection`, `/workstation`).
- **Autonomous 7-Gate PR Approval**: `tupynambalucas-org-guardian` evaluates Pull Requests durably via Cloudflare Workflows (`PrGateEvaluatorWorkflow`), eliminating routine `--admin` branch bypasses.
- **Down-Scoped Token Vending**: `identity/broker/` issues 60-minute repository- and permission-scoped GitHub Installation Access Tokens governed by `config/policies.yaml`.
- **Multi-Provider SSOT Registry**: `portal/core/` validates every `apps/<provider>/<slug>/manifest.json` against `UnifiedAppManifestSchema` (Zod v4) and compiles `registry.generated.ts` consumed by both the SSG portal and API drift/reconciliation workflows.

---

## 2. Subsystems & Packages Catalog

| Layer | Package / Directory              | Package Name                               | Documentation                                      | Agent Context                                      | Responsibility                                                                          |
| :---: | :------------------------------- | :----------------------------------------- | :------------------------------------------------- | :------------------------------------------------- | :-------------------------------------------------------------------------------------- |
| **3** | [`broker/`](./broker/)           | Go Module                                  | [`broker/README.md`](./broker/README.md)           | [`broker/AGENTS.md`](./broker/AGENTS.md)           | Go Security Token Service (STS) for ephemeral GitHub App IATs.                          |
| **3** | [`portal/core/`](./portal/core/) | `@tupynambalucas-dev/identity-portal-core` | [`portal/core/README.md`](./portal/core/README.md) | [`portal/core/AGENTS.md`](./portal/core/AGENTS.md) | Zod v4 SSOT contracts, compliance pages, and generated app registry.                    |
| **3** | [`portal/web/`](./portal/web/)   | `@tupynambalucas-dev/identity-portal-web`  | [`portal/web/README.md`](./portal/web/README.md)   | [`portal/web/AGENTS.md`](./portal/web/AGENTS.md)   | React 19 + Vite + Tailwind FSD SSG/SPA with live `/api/apps/status` hydration.          |
| **3** | [`portal/api/`](./portal/api/)   | `@tupynambalucas-dev/identity-portal-api`  | [`portal/api/README.md`](./portal/api/README.md)   | [`portal/api/AGENTS.md`](./portal/api/AGENTS.md)   | Cloudflare Worker, Workflows, Zero Trust Manifest Flow, Drift & Discord Auto-Reconcile. |

---

## 3. Declarative App Catalog (`apps/`)

`apps/` is an intermediate declarative asset container governed by this Layer-2 bounded context ([`AGENTS.md`](./AGENTS.md)); it intentionally omits its own `AGENTS.md` and `README.md` under the 3-Layer Ceiling. Every app directory strictly follows the **3-File App Anatomy** (`manifest.json`, `description.md`, `README.md`):

|     Provider     | App Name                         | Tier / Plane                  | Technical Spec                                         | Manifest                                                       | Primary Consumers                                 |
| :--------------: | :------------------------------- | :---------------------------- | :----------------------------------------------------- | :------------------------------------------------------------- | :------------------------------------------------ |
|    **GitHub**    | `tupynambalucas-org-manager`     | Tier 1 — Executive Governance | [`README.md`](./apps/github/org-manager/README.md)     | [`manifest.json`](./apps/github/org-manager/manifest.json)     | `identity/broker`, `mcp-github-governance`        |
|    **GitHub**    | `tupynambalucas-org-automation`  | Tier 2A — CI/CD Delivery      | [`README.md`](./apps/github/org-automation/README.md)  | [`manifest.json`](./apps/github/org-automation/manifest.json)  | GitHub Actions, `mcp-github-delivery`             |
|    **GitHub**    | `tupynambalucas-org-guardian`    | Tier 2B — 7-Gate Protection   | [`README.md`](./apps/github/org-guardian/README.md)    | [`manifest.json`](./apps/github/org-guardian/manifest.json)    | `identity/portal/api`, `mcp-github-governance`    |
|    **GitHub**    | `tupynambalucas-developer-tools` | Tier 3 — Workstation OAuth    | [`README.md`](./apps/github/developer-tools/README.md) | [`manifest.json`](./apps/github/developer-tools/manifest.json) | `extensions/gh-tl`, developer workstations        |
| **Google Cloud** | `tupynambalucas-org-workspace`   | Hybrid (OAuth Desktop + SA)   | [`README.md`](./apps/gcloud/org-workspace/README.md)   | [`manifest.json`](./apps/gcloud/org-workspace/manifest.json)   | Rclone, `agent-mesh/gwork`, `agent-mesh/appsheet` |
|   **Discord**    | `tupynambalucas-org-comms`       | Tier 1 — REST Control Plane   | [`README.md`](./apps/discord/org-comms/README.md)      | [`manifest.json`](./apps/discord/org-comms/manifest.json)      | `@tupynambalucas-dev/mcp-discord`                 |
|   **Discord**    | `tupynambalucas-org-community`   | Tier 2 — Member Lifecycle     | [`README.md`](./apps/discord/org-community/README.md)  | [`manifest.json`](./apps/discord/org-community/manifest.json)  | `platform/communications/discord`                 |
|   **Discord**    | `tupynambalucas-org-ops`         | Tier 3 — HTTP Interactions    | [`README.md`](./apps/discord/org-ops/README.md)        | [`manifest.json`](./apps/discord/org-ops/manifest.json)        | `platform/communications/discord`                 |
|     **Meta**     | `tupynambalucas-org-meta`        | Meta Business (Graph v21.0)   | [`README.md`](./apps/meta/org-meta/README.md)          | [`manifest.json`](./apps/meta/org-meta/manifest.json)          | `platform/communications/meta`, `mcp-meta`        |

---

## 4. Directory Layout

```text
identity/
├── apps/
│   ├── github/                 # org-manager/, org-automation/, org-guardian/, developer-tools/
│   ├── gcloud/                 # org-workspace/
│   ├── discord/                # org-comms/, org-community/, org-ops/
│   └── meta/                   # org-meta/
├── broker/                     # Go Token Broker STS (go.mod, cmd/broker/, config/policies.yaml)
├── portal/
│   ├── core/                   # Zod v4 SSOT contracts, compliance & codegen (@tupynambalucas-dev/identity-portal-core)
│   ├── web/                    # React 19 SSG + SPA (@tupynambalucas-dev/identity-portal-web)
│   └── api/                    # Cloudflare Worker + Workflows (@tupynambalucas-dev/identity-portal-api)
├── AGENTS.md                   # Layer-2 bounded context router
└── README.md                   # Subsystem documentation & multi-provider app catalog
```

---

## 5. Development & Verification Commands

```bash
# Build portal shared core (regenerates registry.generated.ts) and web SSG/SPA
pnpm --filter @tupynambalucas-dev/identity-portal-core build
pnpm --filter @tupynambalucas-dev/identity-portal-web build

# Test and typecheck Cloudflare Worker API
pnpm --filter @tupynambalucas-dev/identity-portal-api test
pnpm --filter @tupynambalucas-dev/identity-portal-api typecheck

# Test Go Token Broker
cd identity/broker && go vet ./... && go test -v ./...
```

---

## 6. Governance & Context

- [Foundation Root Documentation](../README.md)
- [Foundation Root Context Router](../AGENTS.md)
- [Identity Bounded Context Router](./AGENTS.md)
- [License](../LICENSE): Apache License 2.0

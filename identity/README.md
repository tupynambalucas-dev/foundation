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
| **3** | [`apps/`](./apps/)               | Declarative SSOT Catalog                   | [`apps/README.md`](./apps/README.md)               | [`apps/AGENTS.md`](./apps/AGENTS.md)               | Multi-provider 3-file app specs (`github`, `gcloud`, `discord`, `meta`).                |
| **3** | [`broker/`](./broker/)           | Go Module                                  | [`broker/README.md`](./broker/README.md)           | [`broker/AGENTS.md`](./broker/AGENTS.md)           | Go Security Token Service (STS) for ephemeral GitHub App IATs.                          |
| **3** | [`portal/core/`](./portal/core/) | `@tupynambalucas-dev/identity-portal-core` | [`portal/core/README.md`](./portal/core/README.md) | [`portal/core/AGENTS.md`](./portal/core/AGENTS.md) | Zod v4 SSOT contracts, compliance pages, and generated app registry.                    |
| **3** | [`portal/web/`](./portal/web/)   | `@tupynambalucas-dev/identity-portal-web`  | [`portal/web/README.md`](./portal/web/README.md)   | [`portal/web/AGENTS.md`](./portal/web/AGENTS.md)   | React 19 + Vite + Tailwind FSD SSG/SPA with live `/api/apps/status` hydration.          |
| **3** | [`portal/api/`](./portal/api/)   | `@tupynambalucas-dev/identity-portal-api`  | [`portal/api/README.md`](./portal/api/README.md)   | [`portal/api/AGENTS.md`](./portal/api/AGENTS.md)   | Cloudflare Worker, Workflows, Zero Trust Manifest Flow, Drift & Discord Auto-Reconcile. |

---

## 3. Directory Layout

```text
identity/
├── apps/
│   ├── AGENTS.md               # Layer-3 declarative catalog context router
│   ├── README.md               # Full 4-provider, 9-app catalog documentation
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
└── README.md                   # Subsystem documentation
```

---

## 4. Development & Verification Commands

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

## 5. Governance & Context

- [Foundation Root Documentation](../README.md)
- [Foundation Root Context Router](../AGENTS.md)
- [Identity Bounded Context Router](./AGENTS.md)
- [Declarative App Catalog](./apps/README.md)
- [License](../LICENSE): Apache License 2.0

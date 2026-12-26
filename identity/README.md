# Machine Identities & Portal (`foundation/identity`)

Sovereign Layer-2 bounded context governing multi-provider machine identities (`github`, `gcloud`, `discord`, `meta`) and the Cloudflare Workers Identity Portal (`https://identity-portal.tupynambalucas.dev`).

---

## Architecture Overview

```text
identity/
├── apps/                       # Layer 3: Declarative 3-file SSOT catalog (12 apps across 4 providers)
│   ├── github/                 # org-manager, org-automation, org-guardian, org-directory, developer-tools
│   ├── github-oauth/           # cloudflare-access
│   ├── gcloud/                 # org-sso, org-workspace
│   ├── discord/                # org-comms, org-community, org-ops
│   └── meta/                   # org-meta (WhatsApp Business Cloud API & Instagram Graph API)
├── directory/                  # Layer 3: Keyless OIDC GitHub Teams -> Cloud Identity Groups reconciler
└── portal/                     # Grouping folder for modular Cloudflare Identity Portal
    ├── core/                   # Layer 3: @tupynambalucas-dev/identity-portal-core
    ├── web/                    # Layer 3: @tupynambalucas-dev/identity-portal-web (React 19 SSG)
    └── api/                    # Layer 3: @tupynambalucas-dev/identity-portal-api (Worker + Workflows)
```

_(The legacy Go Token Broker in `identity/broker/` was decommissioned; CI mints ephemeral Installation Access Tokens via `actions/create-github-app-token`, Edge workflows mint via Web Crypto in `portal/api/src/github/jwt.ts`, and local MCP servers resolve keys in memory via Infisical CLI. See [`../references/explanation/identity-architecture-and-sts-decision.md`](../references/explanation/identity-architecture-and-sts-decision.md).)_

---

## Layer-3 Sovereign Units

| Unit               | Package                                    | Documentation                                      | Agent Context                                      |
| :----------------- | :----------------------------------------- | :------------------------------------------------- | :------------------------------------------------- |
| **App Catalog**    | Declarative SSOT                           | [`apps/README.md`](./apps/README.md)               | [`apps/AGENTS.md`](./apps/AGENTS.md)               |
| **Directory Sync** | Declarative Reconciler                     | [`directory/README.md`](./directory/README.md)     | [`directory/AGENTS.md`](./directory/AGENTS.md)     |
| **Portal Core**    | `@tupynambalucas-dev/identity-portal-core` | [`portal/core/README.md`](./portal/core/README.md) | [`portal/core/AGENTS.md`](./portal/core/AGENTS.md) |
| **Portal Web**     | `@tupynambalucas-dev/identity-portal-web`  | [`portal/web/README.md`](./portal/web/README.md)   | [`portal/web/AGENTS.md`](./portal/web/AGENTS.md)   |
| **Portal API**     | `@tupynambalucas-dev/identity-portal-api`  | [`portal/api/README.md`](./portal/api/README.md)   | [`portal/api/AGENTS.md`](./portal/api/AGENTS.md)   |

---

## Verification Commands

```bash
pnpm --filter @tupynambalucas-dev/identity-portal-core build
pnpm --filter @tupynambalucas-dev/identity-portal-web build
pnpm --filter @tupynambalucas-dev/identity-portal-api test
pnpm --filter @tupynambalucas-dev/identity-portal-api typecheck
```

---

## Governance & Context

- [Root Monorepo Router](../AGENTS.md)
- [Identity Context Router](./AGENTS.md)
- [License](../LICENSE): Apache License 2.0

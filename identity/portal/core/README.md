# Identity Portal Core (`@tupynambalucas-dev/identity-portal-core`)

Authoritative Zod v4 Single Source of Truth (SSOT) contract library, multi-provider manifest compiler (`scripts/generate-registry.ts`), canonical route registry, and legal compliance documents (`/privacy`, `/terms`, `/data-deletion`) powering `identity-portal.tupynambalucas.dev`.

---

## Overview

`@tupynambalucas-dev/identity-portal-core` compiles all 9 declarative 3-file app specs under `foundation/identity/apps/{github,gcloud,discord,meta}/` into `src/registry.generated.ts`, validated at build time with Zod v4 (`zod`).

### Directory Layout

```text
core/
├── scripts/
│   └── generate-registry.ts    # Multi-provider SSOT manifest validator & registry codegen
├── src/
│   ├── schemas/
│   │   ├── app.schema.ts       # AppRecord, ProviderType, AppStatus, Tier specs
│   │   ├── compliance.schema.ts # PRIVACY_CONTENT, TERMS_CONTENT, DATA_DELETION_CONTENT
│   │   ├── drift.schema.ts     # Drift diff and report contracts
│   │   ├── manifest.schema.ts  # UnifiedAppManifestSchema (github, gcloud, discord, meta)
│   │   └── webhook.schema.ts   # GitHub pull_request, check_suite/check_run, installation payloads
│   ├── routes.ts               # PORTAL_PAGE_ROUTES & PORTAL_API_ROUTES
│   ├── registry.generated.ts   # Auto-generated SSOT registry (never edit manually)
│   └── index.ts                # Public barrel export
├── package.json
├── tsconfig.json
└── tsconfig.scripts.json
```

---

## Development Scripts

```bash
pnpm --filter @tupynambalucas-dev/identity-portal-core generate
pnpm --filter @tupynambalucas-dev/identity-portal-core build
pnpm --filter @tupynambalucas-dev/identity-portal-core typecheck
```

---

## Governance & Context

- [Identity Subsystem README](../../README.md)
- [Portal Core Context Router](./AGENTS.md)
- [License](../../../LICENSE): Apache License 2.0

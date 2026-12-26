# Identity Core (`@tupynambalucas-dev/identity-core`)

Authoritative Zod v4 Single Source of Truth (SSOT) contract library, `defineApp()` config-as-code helper, multi-provider manifest compilers, canonical route registry, and legal compliance documents (`/privacy`, `/terms`, `/data-deletion`) powering `foundation/identity/`.

---

## 1. Architecture Overview

`@tupynambalucas-dev/identity-core` is a compiled internal workspace package (`tsc -b`) consumed via `"workspace:*"` by `@tupynambalucas-dev/identity-apps`, `@tupynambalucas-dev/identity-portal-web`, and `@tupynambalucas-dev/identity-portal-api`.

```text
identity/core/
├── src/
│   ├── schemas/        # Zod v4 contracts (app, manifest, compliance, drift, webhook)
│   ├── define-app.ts   # Typed defineApp({ slug, provider, scope, summary, config, portal }) helper
│   ├── compilers.ts    # Pure TS -> provider-native JSON compilers & catalog builder
│   ├── routes.ts       # Canonical portal page and API route constants
│   └── index.ts        # Public entrypoint
├── package.json
└── tsconfig.json
```

---

## 2. Development & Build Commands

```bash
pnpm --filter @tupynambalucas-dev/identity-core build
pnpm --filter @tupynambalucas-dev/identity-core typecheck
```

---

## 3. Navigation

- [Identity Subsystem Context (`../AGENTS.md`)](../AGENTS.md)
- [Typed App Catalog (`../apps/README.md`)](../apps/README.md)
- [Portal Web (`../portal/web/README.md`)](../portal/web/README.md)
- [Portal API (`../portal/api/README.md`)](../portal/api/README.md)

<context-hierarchy>
  <parent src="../../../AGENTS.md" type="global-rules" />
  <parent src="../../AGENTS.md" type="bounded-context-rules" />
  <system-instruction>
    AGENT: You are operating in @tupynambalucas-dev/identity-portal-core (foundation/identity/portal/core). If you have not read "../../../AGENTS.md" and "../../AGENTS.md" in this session, stop now and read them before proceeding. Global and subsystem constraints are mandatory.
  </system-instruction>
</context-hierarchy>

# Identity Portal Core Agent Context Router (`@tupynambalucas-dev/identity-portal-core`)

Layer-3 context router for `@tupynambalucas-dev/identity-portal-core`, the zero-DOM, zero-Worker-runtime TypeScript contract, Zod v4 schema, compliance copy, and build-time multi-provider registry library shared between `identity/portal/web` and `identity/portal/api`.

## Verification Commands (Commands-First)

```bash
# Regenerate src/registry.generated.ts from apps/{github,gcloud,discord,meta}/ and build
pnpm --filter @tupynambalucas-dev/identity-portal-core build

# Run codegen only or typecheck both runtime src/ and Node scripts/
pnpm --filter @tupynambalucas-dev/identity-portal-core generate
pnpm --filter @tupynambalucas-dev/identity-portal-core typecheck
```

## Architectural Boundaries & Ubiquitous Language

- **Zod v4 Unified SSOT (`src/schemas/manifest.schema.ts`)**: `UnifiedAppManifestSchema` (`z.discriminatedUnion('provider', ...)`) validates all 4 providers (`github`, `gcloud`, `discord`, `meta`) and enforces provider-specific invariants (GitHub `<= 34` chars, Discord `2-32` chars, forbidding sunset `team_discussions` and built-in `installation*` events).
- **Build-Time Codegen (`scripts/generate-registry.ts`)**: Scans `foundation/identity/apps/{github,gcloud,discord,meta}/<slug>/` (3-File App Anatomy: `manifest.json`, `description.md`, `README.md`) and emits `src/registry.generated.ts` (gitignored), projecting `GITHUB_APP_TIERS`, `DISCORD_APP_TIERS`, `META_APP_TIERS`, `GITHUB_MANIFESTS_BY_SLUG`, and `PORTAL_APPS_CATALOG`.
- **Shared Contracts & Compliance**: Houses domain types (`IAppRecord`, `IAppLiveStatus`, `IAppsStatusResponse`, `ProviderType`, `AppTier`), canonical route constants (`PORTAL_API_ROUTES`), and legal/compliance content (`/privacy`, `/terms`, `/data-deletion`).
- **Composite Project Reference & Turborepo Inputs**: Declares `"composite": true` for TypeScript Solution Builder (`tsc -b`) and `turbo.json` inputs covering `$TURBO_ROOT$/identity/apps/**/*.{json,md}` so cache invalidates deterministically when any manifest or `description.md` changes.

## Navigation Table (Package Entrypoints)

|  Layer  | Structural Unit                   | Documentation / Source                                           | Responsibility                                                                     |
| :-----: | :-------------------------------- | :--------------------------------------------------------------- | :--------------------------------------------------------------------------------- |
|  **3**  | **Package Docs (`README.md`)**    | [`README.md`](./README.md)                                       | Contract exports, codegen lifecycle, and consumer usage.                           |
| **Src** | **Schemas & Contracts (`src/`)**  | [`src/index.ts`](./src/index.ts)                                 | Public barrel exporting Zod schemas, domain types, routes, and generated registry. |
| **Gen** | **Registry Codegen (`scripts/`)** | [`scripts/generate-registry.ts`](./scripts/generate-registry.ts) | Node/tsx build-time scanner producing `src/registry.generated.ts`.                 |

## Operational & Security Guardrails

- Runtime files under `src/` MUST NOT import React, DOM/browser globals, Node filesystem APIs (`node:fs`, `node:path`), or `@cloudflare/workers-types` (Node APIs are strictly confined to `scripts/`).
- NEVER edit `src/registry.generated.ts` manually; always update `foundation/identity/apps/<provider>/<slug>/{manifest.json,description.md}` and run `pnpm --filter @tupynambalucas-dev/identity-portal-core build`.
- Legacy `portal.json` files are permanently deprecated; all portal presentation metadata resides inside the `"portal"` block of `manifest.json`.
- Keep `PORTAL_API_ROUTES` synchronized with `../api/src/worker.ts` and `../web/src/domains/apps/hooks/useLiveAppStatus.ts`.

## Required Skills

- **Identity Plugin (`@tupynambalucas-dev/plugin-identity`)**: `identity-portal-dev`, `app-manifest-architect`.
- **GitHub Repo Plugin (`@tupynambalucas-dev/plugin-github-repo`)**: `tsconfig-project-refs`.

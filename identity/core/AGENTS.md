<context-hierarchy>
  <parent src="../../AGENTS.md" type="global-rules" />
  <parent src="../AGENTS.md" type="bounded-context-rules" />
</context-hierarchy>

# Identity Core Agent Context Router (`@tupynambalucas-dev/identity-core`)

Layer-3 context router for `@tupynambalucas-dev/identity-core` (`foundation/identity/core/`), the zero-DOM, zero-Worker-runtime TypeScript contract, Zod v4 schema (`defineApp`), provider manifest compiler (`compileProviderManifest`), and legal compliance library shared across `identity/apps`, `identity/portal/web`, `identity/portal/api`, and `identity/directory`.

## Verification Commands (Commands-First)

```bash
pnpm --filter @tupynambalucas-dev/identity-core build
pnpm --filter @tupynambalucas-dev/identity-core typecheck
```

## Architectural Boundaries & Ubiquitous Language

- **Zod v4 SSOT (`src/schemas/`)**: Defines `UnifiedAppDefinitionSchema` (discriminated union on `provider`: `github`, `github-oauth`, `gcloud`, `discord`, `meta`), `GitHubAuthenticationStrategySchema` (`private-key | workload-federation | oauth-user`), compliance documents, drift schemas, and webhook schemas.
- **Type-Safe Authoring (`src/define-app.ts`)**: `defineApp({ slug, provider, scope, summary, config, portal })` narrows `config` per provider at compile time and validates via Zod v4 at runtime.
- **Provider Compilers (`src/compilers.ts`)**: Pure functions (`compileGitHubAppManifest`, `compileDiscordApplicationPayload`, `compileProviderManifest`, `buildIdentityCatalog`) projecting clean provider-native JSON without leaking internal `portal`/`authentication` fields.

## Navigation Table

|  Layer  | Structural Unit  | Documentation / Source                     | Responsibility                                                 |
| :-----: | :--------------- | :----------------------------------------- | :------------------------------------------------------------- |
|  **3**  | **Package Docs** | [`README.md`](./README.md)                 | Package architecture, schema exports, and consumer usage.      |
| **Src** | **Schemas**      | [`src/schemas/`](./src/schemas/)           | Zod v4 discriminated-union app, compliance, and drift schemas. |
| **Src** | **App Helper**   | [`src/define-app.ts`](./src/define-app.ts) | Compile-time and runtime `defineApp()` validator.              |
| **Src** | **Compilers**    | [`src/compilers.ts`](./src/compilers.ts)   | Pure provider-native manifest compilers and catalog builder.   |

## Operational & Security Guardrails

- Keep `@tupynambalucas-dev/identity-core` 100% pure (no DOM, no `node:fs` at runtime, no Cloudflare Workers runtime imports) so it compiles cleanly for Vite, Wrangler, and Node 22.
- Never leak internal `portal` or `authentication` metadata fields in compiled provider-native manifests.

## Required Skills

- **Identity & Repo**: `app-manifest-architect`, `identity-portal-dev`, `router-architect`, `readme-architect`.

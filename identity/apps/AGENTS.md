<context-hierarchy>
  <parent src="../../AGENTS.md" type="global-rules" />
  <parent src="../AGENTS.md" type="bounded-context-rules" />
</context-hierarchy>

# Declarative Multi-Provider App Catalog Agent Context Router (`foundation/identity/apps`)

Layer-3 context router for the schema-validated declarative Single Source of Truth (SSOT) catalog governing all organizational GitHub, Google Cloud, Discord, and Meta applications (`apps/{github,gcloud,discord,meta}/<slug>/`).

## Verification Commands (Commands-First)

```bash
# 1. Validate all manifest.json + description.md against Zod v4 and regenerate registry.generated.ts
pnpm --filter @tupynambalucas-dev/identity-portal-core build

# 2. Verify portal API drift/reconcile unit tests and SSG web build
pnpm --filter @tupynambalucas-dev/identity-portal-api test
pnpm --filter @tupynambalucas-dev/identity-portal-web build
```

## Architectural Boundaries & Ubiquitous Language

- **Strict 3-File App Anatomy**: Every `<provider>/<slug>/` directory MUST contain strictly `manifest.json` (Zod v4 `UnifiedAppManifestSchema`), `description.md` (starting with `<!-- portal-summary: ... -->`), and Archetype D `README.md` (`en-US`, zero emojis). NEVER create Layer-4+ per-app `AGENTS.md`, `portal.json`, `scopes.json`, or `app-config.json`.
- **Codegen Consumer**: [`../portal/core/scripts/generate-registry.ts`](../portal/core/scripts/generate-registry.ts) compiles all manifests into `../portal/core/src/registry.generated.ts` (gitignored); NEVER edit the generated file directly.
- **Scope Prefix Taxonomy**: `org-` (organizational), `saas-` (commercial product), `client-` (B2B client), `oss-` (open source), `dev` (`developer-tools` workstation exception).

## App Catalog Navigation (Manifests & Technical Specs)

|     Provider     | App Slug            | Immutable ID / Identifier          | Manifest                                                          | Technical Spec                                            |
| :--------------: | :------------------ | :--------------------------------- | :---------------------------------------------------------------- | :-------------------------------------------------------- |
|    **GitHub**    | `org-manager`       | App `5648756` / Bot `353527435`    | [`manifest.json`](./github/org-manager/manifest.json)             | [`README.md`](./github/org-manager/README.md)             |
|    **GitHub**    | `org-automation`    | App `5650100` / Bot `353557933`    | [`manifest.json`](./github/org-automation/manifest.json)          | [`README.md`](./github/org-automation/README.md)          |
|    **GitHub**    | `org-guardian`      | App `5959745` / Bot `362146655`    | [`manifest.json`](./github/org-guardian/manifest.json)            | [`README.md`](./github/org-guardian/README.md)            |
|    **GitHub**    | `org-directory`     | Keyless OIDC (`members:read`)      | [`manifest.json`](./github/org-directory/manifest.json)           | [`README.md`](./github/org-directory/README.md)           |
|    **GitHub**    | `developer-tools`   | App `5650238` / Bot `353560338`    | [`manifest.json`](./github/developer-tools/manifest.json)         | [`README.md`](./github/developer-tools/README.md)         |
| **GitHub OAuth** | `cloudflare-access` | Client `Ov23liyVlU5e8jsIupNG`      | [`manifest.json`](./github-oauth/cloudflare-access/manifest.json) | [`README.md`](./github-oauth/cloudflare-access/README.md) |
|    **GCloud**    | `org-sso`           | Project `tupynambalucas-sso`       | [`manifest.json`](./gcloud/org-sso/manifest.json)                 | [`README.md`](./gcloud/org-sso/README.md)                 |
|    **GCloud**    | `org-workspace`     | Project `tupynambalucas-workspace` | [`manifest.json`](./gcloud/org-workspace/manifest.json)           | [`README.md`](./gcloud/org-workspace/README.md)           |
|   **Discord**    | `org-comms`         | App `1580966648729309277` (Tier 1) | [`manifest.json`](./discord/org-comms/manifest.json)              | [`README.md`](./discord/org-comms/README.md)              |
|   **Discord**    | `org-community`     | App `1581000101382459445` (Tier 2) | [`manifest.json`](./discord/org-community/manifest.json)          | [`README.md`](./discord/org-community/README.md)          |
|   **Discord**    | `org-ops`           | App `1581000517096570933` (Tier 3) | [`manifest.json`](./discord/org-ops/manifest.json)                | [`README.md`](./discord/org-ops/README.md)                |
|     **Meta**     | `org-meta`          | Graph API `v21.0` (Tenant Zero)    | [`manifest.json`](./meta/org-meta/manifest.json)                  | [`README.md`](./meta/org-meta/README.md)                  |

## Provider-Specific Non-Inferable Guardrails

- **GitHub**: `github.name <= 34` chars, never ends with `-bot`; forbid `"installation"`/`"installation_repositories"` in `default_events` and `"team_discussions"` in `default_permissions`; preserve Separation of Duties (`org-automation` opens PRs, `org-guardian` approves PRs, `org-manager` governs org).
- **Discord**: `discord.app_name` strictly **2–32 chars**; `team_id` pinned to `1582260665576587364`; `public_bot: false` requires clearing default install links (`integration_types_config: {"0": {}}`) before toggling OFF; restrict `ADMINISTRATOR` exclusively to Tier 1 `org-comms` (`19099617980159`) and forbid admin/guild/role perms on `org-community` (`19028852730944`, `GUILD_MEMBERS` only) and `org-ops` (`2147568640`, HTTP Interactions Ed25519).
- **Meta**: Tenant Zero outbound WhatsApp HSM + Instagram editorial only; strictly forbid `instagram_manage_messages`, `ads_management`, `pages_manage_ads`, and `business_management` (1:1 chat stays in `ecosystem/commercial/omnichannel`).
- **Compliance URLs & Zero Secrets**: Point `/terms`, `/privacy`, and `/data-deletion` (Meta) to `https://identity-portal.tupynambalucas.dev`; NEVER commit `.pem` keys, bot tokens, or Service Account JSON.

## Required Skills

- **Identity Plugin (`@tupynambalucas-dev/plugin-identity`)**: `app-manifest-architect`, `github-app-operator`, `discord-app-operator`, `gcloud-app-operator`, `identity-portal-dev`.
- **Meta & Repo Plugins**: `meta-app-architect`, `readme-architect`, `readme-auditor`.

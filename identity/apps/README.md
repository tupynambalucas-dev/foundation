# Declarative Multi-Provider App Catalog (`foundation/identity/apps`)

Layer-3 declarative Single Source of Truth (SSOT) catalog storing Zod-validated application manifests, canonical descriptions, and technical specifications across GitHub, Google Cloud, Discord, and Meta for `tupynambalucas-dev`.

---

## 1. Overview & 3-File App Anatomy

Every application under `apps/{github,github-oauth,gcloud,discord,meta}/<slug>/` strictly follows the **3-File App Anatomy** validated at compile time by [`@tupynambalucas-dev/identity-core`](../core/README.md) and exported by this workspace (`@tupynambalucas-dev/identity-apps`):

1. **`app.config.ts`**: Typed `defineApp()` contract (`UnifiedAppDefinitionSchema`) discriminated by `"provider": "github" | "github-oauth" | "gcloud" | "discord" | "meta"` and `"scope": "org" | "saas" | "client" | "oss" | "dev"`, including `summary` and provider-specific `config`.
2. **`description.md`**: Canonical 100% pure GFM Markdown description (`en-US`, zero emojis), embedded at build time by `scripts/embed-descriptions.mjs`.
3. **`README.md`**: Archetype D technical specification detailing operational role, runtime flow, vault custody, permission/scope rationale, and security boundaries.

Legacy `portal.json`, `scopes.json`, `app-config.json`, and Layer-4+ per-app `AGENTS.md` files are prohibited; all declarative manifests are governed collectively by [`AGENTS.md`](./AGENTS.md).

---

## 2. Registered Applications Catalog

|     Provider     | App Name                         | Tier / Plane                     | Technical Spec                                            | Manifest                                                          | Primary Consumers                                   |
| :--------------: | :------------------------------- | :------------------------------- | :-------------------------------------------------------- | :---------------------------------------------------------------- | :-------------------------------------------------- |
|    **GitHub**    | `tupynambalucas-org-manager`     | Tier 1 — Executive Governance    | [`README.md`](./github/org-manager/README.md)             | [`app.config.ts`](./github/org-manager/app.config.ts)             | `mcp-github-governance`                             |
|    **GitHub**    | `tupynambalucas-org-automation`  | Tier 2A — CI/CD Delivery         | [`README.md`](./github/org-automation/README.md)          | [`app.config.ts`](./github/org-automation/app.config.ts)          | GitHub Actions, `mcp-github-delivery`               |
|    **GitHub**    | `tupynambalucas-org-guardian`    | Tier 2B — 7-Gate Protection      | [`README.md`](./github/org-guardian/README.md)            | [`app.config.ts`](./github/org-guardian/app.config.ts)            | `identity/portal/api`, `mcp-github-governance`      |
|    **GitHub**    | `tupynambalucas-org-directory`   | Tier 2C — Directory Sync OIDC    | [`README.md`](./github/org-directory/README.md)           | [`app.config.ts`](./github/org-directory/app.config.ts)           | `sync-identity-groups.yml` (`identity/directory`)   |
|    **GitHub**    | `tupynambalucas-org-provisioner` | Tier 2D — Repo Provisioning OIDC | [`README.md`](./github/org-provisioner/README.md)         | [`app.config.ts`](./github/org-provisioner/app.config.ts)         | `provision-gh-extensions.yml` (`extensions/gh-*`)   |
|    **GitHub**    | `tupynambalucas-developer-tools` | Tier 3 — Workstation OAuth       | [`README.md`](./github/developer-tools/README.md)         | [`app.config.ts`](./github/developer-tools/app.config.ts)         | `extensions/gh-tl`, developer workstations          |
| **GitHub OAuth** | `Cloudflare Access (GitHub SSO)` | OAuth App — Zero Trust IdP       | [`README.md`](./github-oauth/cloudflare-access/README.md) | [`app.config.ts`](./github-oauth/cloudflare-access/app.config.ts) | Cloudflare Zero Trust Access                        |
| **Google Cloud** | `tupynambalucas-org-sso`         | Tier-0 SSO & WIF Federation      | [`README.md`](./gcloud/org-sso/README.md)                 | [`app.config.ts`](./gcloud/org-sso/app.config.ts)                 | Cloudflare Access, `sync-identity-groups`, OpenTofu |
| **Google Cloud** | `tupynambalucas-org-workspace`   | Service Account (Workspace)      | [`README.md`](./gcloud/org-workspace/README.md)           | [`app.config.ts`](./gcloud/org-workspace/app.config.ts)           | `agent-mesh/gwork`, `appsheet`, `gcp`               |
|   **Discord**    | `tupynambalucas-org-comms`       | Tier 1 — REST Control Plane      | [`README.md`](./discord/org-comms/README.md)              | [`app.config.ts`](./discord/org-comms/app.config.ts)              | `@tupynambalucas-dev/mcp-discord`                   |
|   **Discord**    | `tupynambalucas-org-community`   | Tier 2 — Member Lifecycle        | [`README.md`](./discord/org-community/README.md)          | [`app.config.ts`](./discord/org-community/app.config.ts)          | `platform/communications/discord`                   |
|   **Discord**    | `tupynambalucas-org-ops`         | Tier 3 — HTTP Interactions       | [`README.md`](./discord/org-ops/README.md)                | [`app.config.ts`](./discord/org-ops/app.config.ts)                | `platform/communications/discord`                   |
|     **Meta**     | `tupynambalucas-org-meta`        | Meta Business (Graph v21.0)      | [`README.md`](./meta/org-meta/README.md)                  | [`app.config.ts`](./meta/org-meta/app.config.ts)                  | `platform/communications/meta`, `mcp-meta`          |

---

## 3. Scope Prefix Taxonomy

|  Prefix   | Ownership                                 | Purpose                                                                             |
| :-------: | :---------------------------------------- | :---------------------------------------------------------------------------------- |
|  `org-`   | `foundation/`, `agent-mesh/`, `platform/` | Organizational control plane, CI/CD, PR protection, and Tenant Zero communications. |
|  `saas-`  | `ecosystem/commercial/`                   | Commercial SaaS product identities isolated from organizational credentials.        |
| `client-` | `ecosystem/clients/`                      | Dedicated B2B client integrations with isolated cloud projects and vaults.          |
|  `oss-`   | `ecosystem/oss/`                          | Public open-source project automation identities.                                   |
|   `dev`   | `foundation/extensions/`                  | Interactive workstation OAuth Device-Flow clients (`developer-tools`).              |

---

## 4. Verification Commands

```bash
# Validate all app.config.ts definitions against Zod v4 and compile the workspace catalog
pnpm --filter @tupynambalucas-dev/identity-core build
pnpm --filter @tupynambalucas-dev/identity-apps build

# Run portal API drift/reconcile tests and rebuild SSG pages
pnpm --filter @tupynambalucas-dev/identity-portal-api test
pnpm --filter @tupynambalucas-dev/identity-portal-web build
```

---

## 5. Governance & Context

- [Declarative App Catalog Context Router](./AGENTS.md)
- [Identity Subsystem Documentation](../README.md)
- [Identity Subsystem Context Router](../AGENTS.md)
- [Portal Core Registry Codegen](../core/README.md)
- [License](../../LICENSE): Apache License 2.0

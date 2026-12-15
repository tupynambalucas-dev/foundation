<context-hierarchy>
  <parent src="../AGENTS.md" type="global-rules" />
  <system-instruction>
    AGENT: You are operating in the Machine Identities & Portal bounded context (foundation/identity). Read "../AGENTS.md" first if not already loaded in this session.
  </system-instruction>
</context-hierarchy>

# Machine Identities & Portal Bounded Context Agent Context Router

Layer-2 context router for `foundation/identity/`, governing multi-provider declarative app manifests (`apps/{github,gcloud,discord,meta}/`), the Go Token Broker STS (`broker/`), and the Cloudflare Workers Identity Portal (`portal/{core,web,api}/` -> `identity-portal.tupynambalucas.dev`).

## Verification Commands (Commands-First)

```bash
pnpm --filter @tupynambalucas-dev/identity-portal-core build
pnpm --filter @tupynambalucas-dev/identity-portal-web build
pnpm --filter @tupynambalucas-dev/identity-portal-api test
pnpm --filter @tupynambalucas-dev/identity-portal-api typecheck
```

## Architectural Boundaries & Ubiquitous Language

- **4-Tier GitHub Apps (`apps/github/`)**: `org-manager` (Bot ID `353527435`), `org-automation` (`353557933`), `org-guardian` (`362146655`), and `developer-tools` (`353560338`).
- **3-Tier Modular Discord Apps (`apps/discord/`, Team `tupynambalucas.dev` `1582260665576587364`)**:
  - Tier 1 (`org-comms`, `1580966648729309277`): Private REST Control Plane (`19099617980159`, `ADMINISTRATOR` for native `COMMUNITY` + MCP Discord).
  - Tier 2 (`org-community`, `1581000101382459445`): Member Lifecycle Bot (`19028852730944`, `GUILD_MEMBERS` intent only, zero admin perms).
  - Tier 3 (`org-ops`, `1581000517096570933`): Serverless Ed25519 HTTP Interactions Bot (`2147568640`, `https://discord.tupynambalucas.dev/api/interactions/org-ops`).
- **Meta Business App (`apps/meta/`)**: `org-meta` (`tupynambalucas-org-meta`, Graph API `v21.0`, outbound WhatsApp HSM + Instagram editorial only; 1:1 chat stays in `ecosystem/commercial/omnichannel`).
- **3-File App Anatomy (`apps/{github,gcloud,discord,meta}/<slug>/`)**: Strictly `manifest.json`, `description.md` (`<!-- portal-summary: ... -->`), and Archetype D `README.md`. NEVER create per-app `AGENTS.md` files inside declarative asset folders.
- **Modular Edge Portal (`portal/{core,web,api}/`)**: `portal/` and `apps/` are intermediate grouping folders and MUST NOT declare `AGENTS.md`.

## Navigation Table (Layer 3 Sovereign Executable Packages)

|   Layer   | Structural Unit                  | Context Router                                     | Documentation                                      | Responsibility                                                                       |
| :-------: | :------------------------------- | :------------------------------------------------- | :------------------------------------------------- | :----------------------------------------------------------------------------------- |
|   **3**   | **Go Token Broker (`broker/`)**  | [`broker/AGENTS.md`](./broker/AGENTS.md)           | [`broker/README.md`](./broker/README.md)           | Go STS vending down-scoped 1h GitHub IATs with OIDC JWKS.                            |
|   **3**   | **Portal Core (`portal/core/`)** | [`portal/core/AGENTS.md`](./portal/core/AGENTS.md) | [`portal/core/README.md`](./portal/core/README.md) | Zod v4 SSOT schemas and generated multi-provider app registry.                       |
|   **3**   | **Portal Web (`portal/web/`)**   | [`portal/web/AGENTS.md`](./portal/web/AGENTS.md)   | [`portal/web/README.md`](./portal/web/README.md)   | React 19 + Vite + FSD SSG portal (`identity-portal.tupynambalucas.dev`).             |
|   **3**   | **Portal API (`portal/api/`)**   | [`portal/api/AGENTS.md`](./portal/api/AGENTS.md)   | [`portal/api/README.md`](./portal/api/README.md)   | Cloudflare Worker, 7-Gate `PrGateEvaluatorWorkflow`, Drift & Discord Auto-Reconcile. |
| **Asset** | **App Manifests (`apps/`)**      | Governed by this router                            | [`README.md`](./README.md)                         | Declarative GitHub, Google Cloud, and Discord 3-file app specs.                      |

## Non-Inferable Guardrails

- NEVER commit `.pem` keys, webhook secrets, or bot tokens; resolve via Infisical or Cloudflare Worker Secrets.
- GitHub Apps: forbid `"installation"`/`"installation_repositories"` in `default_events` and `"team_discussions"` in `default_permissions`.
- Discord Apps: private bots (`public_bot: false`) MUST clear default install links (`integration_types_config: {"0": {}}`) before toggling `Public Bot: OFF`; never invoke `.bind()` on Cloudflare Workers `RpcStub` bindings (`this.env.NOTIFICATIONS.dispatchAlert`).

## Required Skills

- **Identity Plugin (`@tupynambalucas-dev/plugin-identity`)**: `app-manifest-architect`, `github-app-operator`, `discord-app-operator`, `gcloud-app-operator`, `identity-portal-dev`, `identity-pr-gates`, `token-broker-operator`.
- **Cloudflare & Secrets Plugins**: `workers-best-practices`, `wrangler`, `infisical-vault-operator`.

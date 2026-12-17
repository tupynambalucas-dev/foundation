<context-hierarchy>
  <parent src="../AGENTS.md" type="global-rules" />
  <system-instruction>
    AGENT: You are operating in the Machine Identities & Portal bounded context (foundation/identity). If you have not read "../AGENTS.md" in this session, stop now and read it before proceeding. Global and repository constraints are mandatory.
  </system-instruction>
</context-hierarchy>

# Machine Identities & Portal Bounded Context Agent Context Router

Layer-2 context router for `foundation/identity/`, governing multi-provider declarative app manifests (`apps/{github,gcloud,discord,meta}/`), the Go Token Broker STS (`broker/`), and the Cloudflare Workers Identity Portal (`portal/{core,web,api}/` -> `identity-portal.tupynambalucas.dev`).

## Verification Commands (Commands-First)

```bash
# Regenerate multi-provider registry and build portal core + SSG web frontend
pnpm --filter @tupynambalucas-dev/identity-portal-core build
pnpm --filter @tupynambalucas-dev/identity-portal-web build

# Validate Cloudflare Worker API (unit tests + TypeScript)
pnpm --filter @tupynambalucas-dev/identity-portal-api test
pnpm --filter @tupynambalucas-dev/identity-portal-api typecheck

# Validate Go Token Broker STS
cd identity/broker && go vet ./... && go test -v ./...
```

## Architectural Boundaries & Ubiquitous Language

- **4-Tier GitHub Apps (`apps/github/`)**: `org-manager` (Bot ID `353527435`), `org-automation` (`353557933`), `org-guardian` (`362146655`), and `developer-tools` (`353560338`).
- **Google Cloud & Workspace (`apps/gcloud/`)**: `org-workspace` (`tupynambalucas-dev-core`, hybrid Rclone OAuth Desktop + IAM Service Account for `gwork`/`appsheet`).
- **3-Tier Modular Discord Apps (`apps/discord/`, Team `tupynambalucas.dev` `1582260665576587364`)**:
  - Tier 1 (`org-comms`, `1580966648729309277`): Private REST Control Plane (`19099617980159`, `ADMINISTRATOR` for native `COMMUNITY` + `@tupynambalucas-dev/mcp-discord`).
  - Tier 2 (`org-community`, `1581000101382459445`): Member Lifecycle Bot (`19028852730944`, `GUILD_MEMBERS` intent only, zero admin perms).
  - Tier 3 (`org-ops`, `1581000517096570933`): Serverless Ed25519 HTTP Interactions Bot (`2147568640`, `https://discord.tupynambalucas.dev/api/interactions/org-ops`).
- **Meta Business App (`apps/meta/`)**: `org-meta` (`tupynambalucas-org-meta`, Graph API `v21.0`, outbound WhatsApp HSM + Instagram editorial only; 1:1 chat stays in `ecosystem/commercial/omnichannel`).
- **3-File App Anatomy (`apps/{github,gcloud,discord,meta}/<slug>/`)**: Strictly `manifest.json`, `description.md` (`<!-- portal-summary: ... -->`), and Archetype D `README.md`. NEVER create per-app `AGENTS.md` files inside declarative asset folders.
- **Intermediate Grouping Folders (`apps/`, `portal/`)**: MUST NOT declare `AGENTS.md` or boilerplate `README.md` under the 3-Layer Ceiling; all 9 apps are cataloged directly in [`README.md`](./README.md).

## Navigation Table (Layer 3 Sovereign Executable Packages)

|   Layer   | Structural Unit                  | Context Router                                     | Documentation                                      | Responsibility                                                                       |
| :-------: | :------------------------------- | :------------------------------------------------- | :------------------------------------------------- | :----------------------------------------------------------------------------------- |
|   **3**   | **Go Token Broker (`broker/`)**  | [`broker/AGENTS.md`](./broker/AGENTS.md)           | [`broker/README.md`](./broker/README.md)           | Go STS vending down-scoped 1h GitHub IATs with OIDC JWKS.                            |
|   **3**   | **Portal Core (`portal/core/`)** | [`portal/core/AGENTS.md`](./portal/core/AGENTS.md) | [`portal/core/README.md`](./portal/core/README.md) | Zod v4 SSOT schemas and generated multi-provider app registry.                       |
|   **3**   | **Portal Web (`portal/web/`)**   | [`portal/web/AGENTS.md`](./portal/web/AGENTS.md)   | [`portal/web/README.md`](./portal/web/README.md)   | React 19 + Vite + FSD SSG portal (`identity-portal.tupynambalucas.dev`).             |
|   **3**   | **Portal API (`portal/api/`)**   | [`portal/api/AGENTS.md`](./portal/api/AGENTS.md)   | [`portal/api/README.md`](./portal/api/README.md)   | Cloudflare Worker, 7-Gate `PrGateEvaluatorWorkflow`, Drift & Discord Auto-Reconcile. |
| **Asset** | **App Manifests (`apps/`)**      | Governed by this router                            | [`README.md`](./README.md)                         | Declarative GitHub, Google Cloud, Discord, and Meta 3-file app specs.                |

## Operational & Security Guardrails

- NEVER commit `.pem` keys, webhook secrets, Service Account JSON, or bot tokens; resolve via Infisical Cloud or Cloudflare Worker Secrets.
- GitHub Apps: forbid `"installation"`/`"installation_repositories"` in `default_events` and `"team_discussions"` in `default_permissions`.
- Discord Apps: private bots (`public_bot: false`) MUST clear default install links (`integration_types_config: {"0": {}}`) before toggling `Public Bot: OFF`; never invoke `.bind()` on Cloudflare Workers `RpcStub` bindings (`this.env.NOTIFICATIONS.dispatchAlert`).
- Generated Code: NEVER edit `portal/core/src/registry.generated.ts` manually; modify `apps/<provider>/<slug>/{manifest.json,description.md}` and run `pnpm --filter @tupynambalucas-dev/identity-portal-core build`.

## Architectural Plans & Dual-Storage Matrix

- Active and completed identity architectural plans reside under `../.agents/plans/{pending,completed}/` in `pt-BR` and MUST stay mirrored in Dual-Storage (`<appDataDir>/brain/<conversation-id>/<slug>/`).

## Required Skills

- **Identity Plugin (`@tupynambalucas-dev/plugin-identity`)**: `app-manifest-architect`, `github-app-operator`, `discord-app-operator`, `gcloud-app-operator`, `identity-portal-dev`, `identity-pr-gates`, `token-broker-operator`.
- **Meta, Cloudflare & Secrets Plugins**: `meta-app-architect`, `workers-best-practices`, `wrangler`, `cloudflare-one`, `infisical-vault-operator`.

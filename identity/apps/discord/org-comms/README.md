# Discord Communications Control Plane (`tupynambalucas-org-comms`)

Tier-1 Discord Control Plane Application (`Application ID: 1580966648729309277`, Team `tupynambalucas.dev` `1582260665576587364`) governing hybrid Discord server topology, native Community settings, role-based channel permissions (RBAC), and channel-scoped incoming webhooks via stateless Discord REST API v10.

---

## 1. Overview & Operational Role

`tupynambalucas-org-comms` is the **Tier 1 Infrastructure & Control Plane** bot in the 3-Tier modular Discord architecture. It separates privileged guild topology administration from day-to-day community lifecycle events (`org-community`) and interactive engineering slash commands (`org-ops`).

Primary consumers and operational use cases:

- **MCP Discord Control Plane (`@tupynambalucas-dev/mcp-discord`)**: Provisioning and auditing server categories, public/private channels, role hierarchies, permission overwrites, and native `COMMUNITY` metadata (`rules_channel_id`, `public_updates_channel_id`, server description).
- **Scoped Webhook Provisioning**: Creates, audits, and rotates channel-scoped incoming webhooks (`#identity-alerts`, `#pull-requests`, `#releases`, `#changelog`, `#deployments`, `#security-gates`, `#contact-inbox`) consumed by the `tupynambalucas-communications-notifications` Cloudflare Edge Worker (`platform/communications/notifications/`).
- **Zero-Hosting Stateless Operation**: Operates purely over HTTPS REST API v10 (`https://discord.com/api/v10`) on demand; requires no 24/7 Gateway WebSocket daemon.

---

## 2. Architecture & Runtime Flow

1. **On-Demand REST Control Plane**: Authorized operators and AI agents invoke `@tupynambalucas-dev/mcp-discord`, which resolves `DISCORD_BOT_TOKEN` and `DISCORD_GUILD_ID` in memory via Infisical Cloud (`/communications/discord`).
2. **Credential Decoupling from Edge Workers**: The production notification Worker (`notify.tupynambalucas.dev`) NEVER holds `DISCORD_BOT_TOKEN`. Instead, `org-comms` provisions channel-scoped webhook URLs that can only post to their single assigned channel.
3. **Role Hierarchy Positioning**: In Discord Server Settings -> Roles, the `tupynambalucas-org-comms` managed role MUST sit immediately below `Owner` so it can manage all downstream organizational team roles (`Lead Architects`, `Core Maintainers`, `Security Managers`, `Infra Ops`, `Core Engineers`) and public profile roles.
4. **Automated Metadata Reconciliation**: `foundation/identity/portal/api/` reconciles application metadata (description, tags, compliance URLs) via `PATCH /applications/@me` on merge to `main`.

---

## 3. Identity & Vault Specification

| Property                            | Value                                                                |
| :---------------------------------- | :------------------------------------------------------------------- |
| **Provider / Scope**                | `discord` / `org`                                                    |
| **Discord App Name**                | `tupynambalucas-org-comms`                                           |
| **Tier / Plane**                    | Tier 1 — Infrastructure & Control Plane                              |
| **Application ID**                  | `1580966648729309277`                                                |
| **Developer Team ID**               | `1582260665576587364` (`tupynambalucas.dev`)                         |
| **Hosting Mode**                    | `rest-control-plane` (zero persistent Gateway server)                |
| **Permissions Integer**             | `19099617980159` (32 explicit permissions including `ADMINISTRATOR`) |
| **OAuth2 Scopes**                   | `bot`, `applications.commands`                                       |
| **Public Bot / Privileged Intents** | `Public Bot: OFF` / All 3 Privileged Intents `OFF`                   |
| **Infisical Vault Path**            | `/communications/discord` (`DISCORD_BOT_TOKEN`, `DISCORD_GUILD_ID`)  |
| **Portal Detail Page**              | `https://identity-portal.tupynambalucas.dev/apps/org-comms`          |
| **Primary Consumer**                | `@tupynambalucas-dev/mcp-discord` (`agent-mesh`)                     |

---

## 4. Permission & Scope Matrix

Permissions declared in [`app.config.ts`](./app.config.ts) (`bitfield: 19099617980159`) are grouped by control-plane responsibility:

| Permission Group                      | Included Permissions                                                                                                                                                                                                                                                      | Operational Rationale                                                                                                                                                                            |
| :------------------------------------ | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Guild & Native Community**          | `ADMINISTRATOR`, `MANAGE_GUILD`, `VIEW_AUDIT_LOG`, `MANAGE_GUILD_EXPRESSIONS`, `CREATE_INSTANT_INVITE`                                                                                                                                                                    | Required by Discord REST API v10 `PATCH /guilds/{id}` to enable native `COMMUNITY` features, `rules_channel_id`, `public_updates_channel_id`, and server description, plus audit log inspection. |
| **Topology & RBAC**                   | `MANAGE_CHANNELS`, `MANAGE_ROLES`, `MANAGE_WEBHOOKS`, `VIEW_CHANNEL`                                                                                                                                                                                                      | Provision categories, channels, per-channel RBAC permission overwrites (`PUT /channels/{id}/permissions/{overwrite}`), and scoped webhooks.                                                      |
| **Messaging, Threads & Events**       | `SEND_MESSAGES`, `MANAGE_MESSAGES`, `EMBED_LINKS`, `ATTACH_FILES`, `READ_MESSAGE_HISTORY`, `ADD_REACTIONS`, `USE_APPLICATION_COMMANDS`, `MANAGE_THREADS`, `CREATE_PUBLIC_THREADS`, `CREATE_PRIVATE_THREADS`, `SEND_MESSAGES_IN_THREADS`, `MANAGE_EVENTS`, `CREATE_EVENTS` | Publish structured rules/welcome embeds, manage onboarding threads, and configure scheduled guild events.                                                                                        |
| **Moderation & Voice Administration** | `KICK_MEMBERS`, `BAN_MEMBERS`, `MODERATE_MEMBERS`, `MANAGE_NICKNAMES`, `CONNECT`, `SPEAK`, `STREAM`, `MUTE_MEMBERS`, `DEAFEN_MEMBERS`, `MOVE_MEMBERS`                                                                                                                     | Administrative enforcement and voice channel governance across internal war rooms and community lounges.                                                                                         |

---

## 5. Security Boundaries & Non-Goals

- **Exclusive `ADMINISTRATOR` Quarantine**: `org-comms` is the ONLY Discord app allowed to hold `ADMINISTRATOR`, `MANAGE_GUILD`, or `MANAGE_ROLES`. Tier 2 (`org-community`) and Tier 3 (`org-ops`) are strictly prohibited from holding administrative privileges.
- **Private Bot Enforcement**: `public_bot` MUST remain `false` with default install links cleared (`integration_types_config: {"0": {}}`) in the Discord Developer Portal so external users cannot invite the control-plane bot to third-party servers.
- **No Production Worker Exposure**: `DISCORD_BOT_TOKEN` is never bound to Cloudflare Workers handling external traffic; edge workers receive only single-channel webhook URLs.
- **Compliance URLs**: Terms of Service (`https://identity-portal.tupynambalucas.dev/terms`) and Privacy Policy (`https://identity-portal.tupynambalucas.dev/privacy`).

---

## 6. Directory Layout

```text
org-comms/
├── manifest.json       # Unified Zod-validated Discord App + portal manifest
├── description.md      # Canonical GFM App description + portal-summary marker
└── README.md           # Technical identity specification
```

---

## 7. Governance & Context

- [Declarative App Catalog](../../README.md)
- [Declarative App Catalog Context Router](../../AGENTS.md)
- [Identity Subsystem Documentation](../../../README.md)
- [Identity Subsystem Context Router](../../../AGENTS.md)
- [App Manifest](./app.config.ts)
- [Canonical App Description](./description.md)
- [License](../../../../LICENSE): Apache License 2.0

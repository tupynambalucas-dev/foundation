# Discord Serverless Ops Interactions Bot (`tupynambalucas-org-ops`)

Tier-3 modular Discord Application (`Application ID: 1581000517096570933`, Team `tupynambalucas.dev` `1582260665576587364`) delivering 100% stateless, Ed25519-verified HTTP Interactions (Slash Commands) on Cloudflare Workers (`https://discord.tupynambalucas.dev/api/interactions/org-ops`) for internal engineering and community profile workflows.

---

## 1. Overview & Operational Role

`tupynambalucas-org-ops` is the **Tier 3 Serverless Interactions Plane** application in the 3-Tier modular Discord architecture. It handles interactive Slash Commands and Discord component interactions (buttons, select menus) entirely via stateless HTTP POST callbacks at the Cloudflare Edge—eliminating Gateway WebSockets, idle container costs, and privileged intents.

Primary consumers and operational use cases:

- **Internal Engineering Slash Commands**: Powers `/status`, `/drift`, `/pr`, and `/deploy` inside restricted `OPERATIONS` and `ENGINEERING` channels.
- **Interactive Profile Discovery (`/profile-quiz`)**: Guides members through interactive self-service specialization discovery and profile role guidance (`platform/communications/discord`).
- **Edge-Native Responsiveness**: Responds within Discord's strict 3-second interaction acknowledgment SLA directly from Cloudflare Workers (`tupynambalucas-communications-discord`).

---

## 2. Architecture & Runtime Flow

1. **HTTP Interactions Endpoint**: Discord sends `POST` requests to `https://discord.tupynambalucas.dev/api/interactions/org-ops` containing `X-Signature-Ed25519` and `X-Signature-Timestamp` headers.
2. **Cryptographic Ed25519 Verification**: The Worker (`platform/communications/discord`) verifies every request signature against `ORG_OPS_DISCORD_PUBLIC_KEY` using native Web Crypto `Ed25519` before parsing JSON payloads; invalid signatures are rejected immediately with `401 Unauthorized`.
3. **PING & Command Dispatch**:
   - `type: 1` (`PING`): Returns `{ "type": 1 }` (`PONG`) to satisfy Discord Developer Portal endpoint validation.
   - `type: 2` (`APPLICATION_COMMAND`) & `type: 3` (`MESSAGE_COMPONENT`): Routes to the corresponding command handler (`/status`, `/drift`, `/pr`, `/deploy`, `/profile-quiz`) and returns an ephemeral or channel-scoped embed response.
4. **Zero Gateway / Zero Privileged Intents**: No WebSocket connection is opened and no Gateway intents are enabled.

---

## 3. Identity & Vault Specification

| Property                            | Value                                                                                                                   |
| :---------------------------------- | :---------------------------------------------------------------------------------------------------------------------- |
| **Provider / Scope**                | `discord` / `org`                                                                                                       |
| **Discord App Name**                | `tupynambalucas-org-ops`                                                                                                |
| **Tier / Plane**                    | Tier 3 — Serverless Ops & Interactive Commands Plane                                                                    |
| **Application ID**                  | `1581000517096570933`                                                                                                   |
| **Developer Team ID**               | `1582260665576587364` (`tupynambalucas.dev`)                                                                            |
| **Hosting Mode**                    | `http-interactions` (100% stateless Cloudflare Worker)                                                                  |
| **Interactions Endpoint URL**       | `https://discord.tupynambalucas.dev/api/interactions/org-ops`                                                           |
| **Permissions Integer**             | `2147568640` (5 minimal read/reply permissions)                                                                         |
| **OAuth2 Scopes**                   | `bot`, `applications.commands`                                                                                          |
| **Public Bot / Privileged Intents** | `Public Bot: OFF` / All 3 Privileged Intents `OFF`                                                                      |
| **Infisical Vault Path**            | `/communications/discord` (`ORG_OPS_DISCORD_BOT_TOKEN`, `ORG_OPS_DISCORD_APPLICATION_ID`, `ORG_OPS_DISCORD_PUBLIC_KEY`) |
| **Portal Detail Page**              | `https://identity-portal.tupynambalucas.dev/apps/org-ops`                                                               |
| **Primary Consumer**                | `platform/communications/discord` (`tupynambalucas-communications-discord`)                                             |

---

## 4. Permission & Scope Matrix

All 5 permissions declared in [`app.config.ts`](./app.config.ts) (`bitfield: 2147568640`) enforce the smallest viable read/reply footprint:

| Permission                 | Operational Rationale                                                |
| :------------------------- | :------------------------------------------------------------------- |
| `VIEW_CHANNEL`             | Visibility into channels where slash commands are invoked.           |
| `SEND_MESSAGES`            | Send follow-up responses and command output messages.                |
| `EMBED_LINKS`              | Render structured operational status, drift, and quiz embeds.        |
| `READ_MESSAGE_HISTORY`     | Read thread/channel context when responding to interactive commands. |
| `USE_APPLICATION_COMMANDS` | Execute registered guild slash commands.                             |

---

## 5. Security Boundaries & Non-Goals

- **Zero Administrative or Moderation Authority**: Strictly prohibited from holding `ADMINISTRATOR`, `MANAGE_GUILD`, `MANAGE_ROLES`, `MANAGE_CHANNELS`, `MANAGE_MESSAGES`, `MODERATE_MEMBERS`, `KICK_MEMBERS`, or `BAN_MEMBERS`.
- **Mandatory Signature Verification**: Any HTTP request lacking a valid `X-Signature-Ed25519` signature over `timestamp + rawBody` is rejected before handler execution.
- **No Unsolicited Message Reading**: With `MESSAGE_CONTENT` intent OFF and no Gateway connection, `org-ops` can ONLY observe explicit slash commands and component clicks directed at it.
- **Compliance URLs**: Terms of Service (`https://identity-portal.tupynambalucas.dev/terms`) and Privacy Policy (`https://identity-portal.tupynambalucas.dev/privacy`).

---

## 6. Directory Layout

```text
org-ops/
├── app.config.ts       # Unified Zod-validated Discord App + portal manifest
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

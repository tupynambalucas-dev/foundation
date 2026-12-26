# Discord Community & Member Lifecycle Bot (`tupynambalucas-org-community`)

Tier-2 modular Discord Bot Application (`Application ID: 1581000101382459445`, Team `tupynambalucas.dev` `1582260665576587364`) dedicated to public community engagement, member join/departure lifecycle auditing (`GUILD_MEMBERS`), Code of Conduct onboarding, threads, and scheduled events on `tupynambalucas.dev`.

---

## 1. Overview & Operational Role

`tupynambalucas-org-community` is the **Tier 2 Community & Lifecycle Plane** bot in the 3-Tier modular Discord architecture. Because Discord delivers member join (`GUILD_MEMBER_ADD`) and departure (`GUILD_MEMBER_REMOVE`) events exclusively over a persistent Gateway WebSocket requiring the privileged `GUILD_MEMBERS` intent, isolating this capability into its own least-privilege bot prevents a long-running Gateway process from ever holding server-wide administrative permissions.

Primary consumers and operational use cases:

- **Member Arrivals & Onboarding**: Greets incoming members in `#member-arrivals` with Code of Conduct links, community orientation, and profile role onboarding pointers.
- **Private Departure & Join Audit Trail**: Logs member arrivals and departures to the restricted `#member-audit` channel (visible only to `Owner`, `Lead Architects`, and `Security Managers`).
- **Community Operations**: Manages public discussion threads, scheduled community events, and first-line moderation (timeouts and message cleanup) without touching server topology or role definitions.

---

## 2. Architecture & Runtime Flow

1. **Gateway WebSocket Runtime (`hosting_mode: "gateway"`)**: Designed to run in `platform/communications/discord/` via Cloudflare Workers + Durable Objects (WebSocket Hibernation API) or a lightweight Kubernetes pod, maintaining a minimal heartbeat connection subscribed strictly to the `GUILD_MEMBERS` intent.
2. **Event Dispatch**:
   - On `GUILD_MEMBER_ADD`: Posts a welcome embed in `#member-arrivals` and an audit entry in `#member-audit`.
   - On `GUILD_MEMBER_REMOVE`: Posts a structured departure audit entry in `#member-audit`.
3. **Zero Control-Plane Overlap**: Unlike `org-comms`, this bot cannot create/delete channels, alter role hierarchies, or modify guild settings. Unlike `org-ops`, it does not serve internal engineering slash commands.

---

## 3. Identity & Vault Specification

| Property                       | Value                                                                                                                                     |
| :----------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------- |
| **Provider / Scope**           | `discord` / `org`                                                                                                                         |
| **Discord App Name**           | `tupynambalucas-org-community`                                                                                                            |
| **Tier / Plane**               | Tier 2 — Community & Member Lifecycle Plane                                                                                               |
| **Application ID**             | `1581000101382459445`                                                                                                                     |
| **Developer Team ID**          | `1582260665576587364` (`tupynambalucas.dev`)                                                                                              |
| **Hosting Mode**               | `gateway` (Durable Objects WebSocket or K8s pod)                                                                                          |
| **Permissions Integer**        | `19028852730944` (14 least-privilege community permissions)                                                                               |
| **OAuth2 Scopes**              | `bot`, `applications.commands`                                                                                                            |
| **Public Bot**                 | `false` (`Guild Install` only; default install link cleared)                                                                              |
| **Privileged Gateway Intents** | **Server Members (`GUILD_MEMBERS`): ON**; `Presence`: OFF; `Message Content`: OFF                                                         |
| **Infisical Vault Path**       | `/communications/discord` (`ORG_COMMUNITY_DISCORD_BOT_TOKEN`, `ORG_COMMUNITY_DISCORD_APPLICATION_ID`, `ORG_COMMUNITY_DISCORD_PUBLIC_KEY`) |
| **Portal Detail Page**         | `https://identity-portal.tupynambalucas.dev/apps/org-community`                                                                           |
| **Primary Consumer**           | `platform/communications/discord`                                                                                                         |

---

## 4. Permission & Scope Matrix

All 14 permissions declared in [`app.config.ts`](./app.config.ts) (`bitfield: 19028852730944`) are strictly bounded to community channels and first-line moderation:

| Permission                                                            | Operational Rationale                                                 |
| :-------------------------------------------------------------------- | :-------------------------------------------------------------------- |
| `VIEW_CHANNEL`, `READ_MESSAGE_HISTORY`                                | Observe target community channels and inspect context for moderation. |
| `SEND_MESSAGES`, `EMBED_LINKS`, `ATTACH_FILES`, `ADD_REACTIONS`       | Deliver rich welcome embeds, onboarding guides, and reaction prompts. |
| `MANAGE_MESSAGES`                                                     | Remove spam or Code of Conduct violations in community channels.      |
| `MANAGE_THREADS`, `CREATE_PUBLIC_THREADS`, `SEND_MESSAGES_IN_THREADS` | Organize Q&A, study groups, and showcase discussions in threads.      |
| `CREATE_EVENTS`, `MANAGE_EVENTS`                                      | Schedule and manage community workshops and engineering livestreams.  |
| `MODERATE_MEMBERS`                                                    | Issue temporary timeouts during first-line community moderation.      |
| `USE_APPLICATION_COMMANDS`                                            | Support community-facing slash commands when invoked.                 |

---

## 5. Security Boundaries & Non-Goals

- **Strictly Forbidden Administrative Scopes**: NEVER grant `ADMINISTRATOR`, `MANAGE_GUILD`, `MANAGE_ROLES`, `MANAGE_CHANNELS`, `MANAGE_WEBHOOKS`, `KICK_MEMBERS`, or `BAN_MEMBERS` to `org-community`.
- **Intent Minimization**: Only `GUILD_MEMBERS` is enabled. `GUILD_PRESENCES` and `MESSAGE_CONTENT` MUST remain **OFF** to prevent unnecessary exposure of member message bodies and presence telemetry.
- **Role Hierarchy Positioning**: Place below `tupynambalucas-org-comms` and below all internal staff roles (`Owner`, `Lead Architects`, `Core Maintainers`, `Security Managers`) so it can never moderate staff accounts.
- **Compliance URLs**: Terms of Service (`https://identity-portal.tupynambalucas.dev/terms`) and Privacy Policy (`https://identity-portal.tupynambalucas.dev/privacy`).

---

## 6. Directory Layout

```text
org-community/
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

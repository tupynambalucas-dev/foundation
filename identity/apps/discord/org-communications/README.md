# `tupynambalucas-org-communications` (`foundation/identity/apps/discord/org-communications/`)

Declarative Single Source of Truth (SSOT) manifest for the corporate Discord Communications Application (`tupynambalucas.dev`).

## Anatomy

- [`manifest.json`](./manifest.json): Unified Discord App manifest (`provider: "discord"`, bitfield `805325968`, compliance URLs, and portal metadata).
- [`description.md`](./description.md): Canonical application description and portal summary.

## Invite & Provisioning Parameters

- **Permission Integer**: `805325968` (`MANAGE_CHANNELS` | `VIEW_AUDIT_LOG` | `VIEW_CHANNEL` | `SEND_MESSAGES` | `EMBED_LINKS` | `MANAGE_ROLES` | `MANAGE_WEBHOOKS`)
- **Developer Portal Onboarding**: Select **"Build a bot"** (`Public Bot: OFF`, all Privileged Gateway Intents `OFF`, `Guild Install` only; do not select Discord Social SDK or Activities)
- **OAuth2 Scopes**: `bot applications.commands` (ready for serverless HTTP Interactions)
- **Hosting Mode**: `rest-control-plane` (zero server required; future HTTP Interactions in dedicated `tupynambalucas-communications-discord` Worker at `https://discord.tupynambalucas.dev/api/interactions/org-communications`)
- **Infisical Vault Path**: `/communications/discord` (`DISCORD_BOT_TOKEN`, `DISCORD_GUILD_ID`)
- **Consumer**: `@tupynambalucas-dev/mcp-discord` (`agent-mesh`)

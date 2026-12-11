# `tupynambalucas-org-comms` (`foundation/identity/apps/discord/org-comms/`)

Declarative Single Source of Truth (SSOT) manifest for the corporate Discord Communications Application (`tupynambalucas.dev`).

## Anatomy

- [`manifest.json`](./manifest.json): Unified Discord App manifest (`provider: "discord"`, bitfield `19099617980159`, compliance URLs, and portal metadata).
- [`description.md`](./description.md): Canonical application description and portal summary.

## Invite & Provisioning Parameters

- **Permission Integer**: `19099617980159` (Tier 1 Full-Authority Control Plane: 32 explicit permissions including `ADMINISTRATOR`, required by Discord REST API v10 `PATCH /guilds/{id}` to enable native `COMMUNITY`, `rules_channel_id`, `public_updates_channel_id`, and server description; strictly isolated from Workers and public users)
- **Developer Portal Onboarding**: Select **"Build a bot"** (`Public Bot: OFF`, all Privileged Gateway Intents `OFF`, `Guild Install` only; do not select Discord Social SDK or Activities)
- **OAuth2 Scopes**: `bot applications.commands` (ready for serverless HTTP Interactions)
- **Hosting Mode**: `rest-control-plane` (zero server required; future HTTP Interactions in dedicated `tupynambalucas-communications-discord` Worker at `https://discord.tupynambalucas.dev/api/interactions/org-comms`)
- **Infisical Vault Path**: `/communications/discord` (`DISCORD_BOT_TOKEN`, `DISCORD_GUILD_ID`)
- **Consumer**: `@tupynambalucas-dev/mcp-discord` (`agent-mesh`)

# `tupynambalucas-ops-bot` (`foundation/identity/apps/discord/ops-bot/`)

Declarative Single Source of Truth (SSOT) manifest for the corporate Discord Operations Bot (`tupynambalucas.dev`).

## Anatomy

- [`manifest.json`](./manifest.json): Unified Discord App manifest (`provider: "discord"`, bitfield `536890384`, compliance URLs, and portal metadata).
- [`description.md`](./description.md): Canonical application description and portal summary.

## Invite & Provisioning Parameters

- **Permission Integer**: `536890384` (`MANAGE_CHANNELS` | `VIEW_CHANNEL` | `SEND_MESSAGES` | `EMBED_LINKS` | `MANAGE_WEBHOOKS`)
- **OAuth2 Scopes**: `bot` (add `applications.commands` if HTTP Interactions are enabled later)
- **Hosting Mode**: `rest-control-plane` (zero server required; future HTTP Interactions in dedicated `tupynambalucas-discord` Worker at `https://discord.tupynambalucas.dev/api/interactions/ops-bot`)
- **Infisical Vault Path**: `/communications/notifications` (`DISCORD_BOT_TOKEN`, `DISCORD_GUILD_ID`)
- **Consumer**: `@tupynambalucas-dev/mcp-notifications` (`agent-mesh`)

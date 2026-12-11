# `tupynambalucas-org-ops` (`foundation/identity/apps/discord/org-ops/`)

Declarative Single Source of Truth (SSOT) manifest for the modular Tier 3 Serverless Ops Interactions Application (`tupynambalucas.dev`).

## Anatomy

- [`manifest.json`](./manifest.json): Unified Discord App manifest (`provider: "discord"`, bitfield `2147568640`, `hosting_mode: "http-interactions"`, compliance URLs, and portal metadata).
- [`description.md`](./description.md): Canonical application description and portal summary.

## Invite & Provisioning Parameters

- **Permission Integer**: `2147568640` (5 minimal permissions: `VIEW_CHANNEL`, `SEND_MESSAGES`, `EMBED_LINKS`, `READ_MESSAGE_HISTORY`, `USE_APPLICATION_COMMANDS`)
- **Developer Portal Onboarding**: Select **"Build a bot"** (`Public Bot: OFF`, `Guild Install` only, all 3 **Privileged Gateway Intents OFF**)
- **OAuth2 Scopes**: `bot applications.commands`
- **Interactions Endpoint URL**: `https://discord.tupynambalucas.dev/api/interactions/org-ops` (activated when Phase 6A Worker is deployed)
- **Infisical Vault Path**: `/communications/discord` (`ORG_OPS_DISCORD_BOT_TOKEN`, `ORG_OPS_DISCORD_APPLICATION_ID`, `ORG_OPS_DISCORD_PUBLIC_KEY`)

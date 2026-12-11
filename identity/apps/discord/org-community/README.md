# `tupynambalucas-org-community` (`foundation/identity/apps/discord/org-community/`)

Declarative Single Source of Truth (SSOT) manifest for the modular Tier 2 Discord Community & Member Lifecycle Bot (`tupynambalucas.dev`).

## Anatomy

- [`manifest.json`](./manifest.json): Unified Discord App manifest (`provider: "discord"`, bitfield `19028852730944`, `hosting_mode: "gateway"`, compliance URLs, and portal metadata).
- [`description.md`](./description.md): Canonical application description and portal summary.

## Invite & Provisioning Parameters

- **Permission Integer**: `19028852730944` (14 least-privilege community permissions; zero `ADMINISTRATOR`, `MANAGE_GUILD`, or `MANAGE_ROLES`)
- **Developer Portal Onboarding**: Select **"Build a bot"** (`Public Bot: OFF`, `Guild Install` only; enable ONLY **Server Members Intent** (`GUILD_MEMBERS`) so the bot can receive `GUILD_MEMBER_ADD` and `GUILD_MEMBER_REMOVE`; keep `Presence` and `Message Content` intents **OFF**)
- **OAuth2 Scopes**: `bot applications.commands`
- **Hosting Mode**: `gateway` (Cloudflare Durable Objects WebSocket client or K8s deployment in `platform/communications/discord/`)
- **Infisical Vault Path**: `/communications/discord` (`ORG_COMMUNITY_DISCORD_BOT_TOKEN`, `ORG_COMMUNITY_DISCORD_APPLICATION_ID`, `ORG_COMMUNITY_DISCORD_PUBLIC_KEY`)

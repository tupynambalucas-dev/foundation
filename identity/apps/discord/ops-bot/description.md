<!-- portal-summary: Corporate Discord Operations Bot managing channel topology and scoped webhooks for tupynambalucas.dev Ops via stateless REST API v10. -->

# `tupynambalucas-ops-bot`

Corporate machine identity for managing the private `tupynambalucas.dev Ops` Discord server through the `@tupynambalucas-dev/mcp-notifications` control plane.

## Purpose & Scope

- Provisions and reconciles the `Operations` category and operational alert channels (`#contact-inbox`, `#identity-alerts`, `#security-gates`, `#deployments`).
- Creates, audits, and rotates channel-scoped incoming webhooks consumed by the `tupynambalucas-notifications` Cloudflare Edge Worker (`platform/communications/notifications/`).
- Operates with zero persistent hosting in REST control-plane mode (`https://discord.com/api/v10`).

## Security & Privilege Separation

- Permission bitfield `536890384` grants strictly `MANAGE_CHANNELS`, `VIEW_CHANNEL`, `SEND_MESSAGES`, `EMBED_LINKS`, and `MANAGE_WEBHOOKS` (no Administrator permission, no privileged intents).
- `DISCORD_BOT_TOKEN` is stored exclusively in Infisical Cloud (`/communications/notifications`) and never injected into production Cloudflare Workers.

## Compliance

- Terms of Service: `https://identity-portal.tupynambalucas.dev/terms`
- Privacy Policy: `https://identity-portal.tupynambalucas.dev/privacy`

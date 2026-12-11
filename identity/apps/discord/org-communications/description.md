<!-- portal-summary: Corporate Discord Communications Application managing hybrid server channel topology, RBAC, and scoped webhooks for tupynambalucas.dev via stateless REST API v10. -->

# `tupynambalucas-org-communications`

Corporate machine identity for managing the hybrid `tupynambalucas.dev` Discord server (public `Community` + private `Operations` RBAC) through the `@tupynambalucas-dev/mcp-discord` control plane.

## Purpose & Scope

- Provisions and reconciles the private `Operations` category (`@everyone: VIEW_CHANNEL = Deny`) and operational alert channels (`#identity-alerts`, `#pull-requests`, `#contact-inbox`, `#security-gates`, `#deployments`).
- Creates, audits, and rotates channel-scoped incoming webhooks consumed by the `tupynambalucas-communications-notifications` Cloudflare Edge Worker (`platform/communications/notifications/`).
- Operates with zero persistent hosting in REST control-plane mode (`https://discord.com/api/v10`).

## Security & Privilege Separation

- Permission bitfield `805325968` grants strictly `MANAGE_CHANNELS`, `VIEW_AUDIT_LOG`, `VIEW_CHANNEL`, `SEND_MESSAGES`, `EMBED_LINKS`, `MANAGE_ROLES` (required by Discord REST API v10 for `PUT /channels/{id}/permissions/{overwrite}`), and `MANAGE_WEBHOOKS` (no `Administrator`, no `Manage Guild`, no privileged intents).
- `DISCORD_BOT_TOKEN` is stored exclusively in Infisical Cloud (`/communications/discord`) and never injected into production Cloudflare Workers.

## Compliance

- Terms of Service: `https://identity-portal.tupynambalucas.dev/terms`
- Privacy Policy: `https://identity-portal.tupynambalucas.dev/privacy`

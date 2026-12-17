<!-- portal-summary: Corporate Discord Communications Application managing hybrid server channel topology, RBAC, and scoped webhooks for tupynambalucas.dev via stateless REST API v10. -->

# `tupynambalucas-org-comms`

Corporate machine identity for managing the hybrid `tupynambalucas.dev` Discord server (public `Community` + private `Operations` RBAC) through the `@tupynambalucas-dev/mcp-discord` control plane.

## Purpose & Scope

- Provisions and reconciles the private `Operations` category (`@everyone: VIEW_CHANNEL = Deny`) and operational alert channels (`#identity-alerts`, `#pull-requests`, `#contact-inbox`, `#security-gates`, `#deployments`).
- Creates, audits, and rotates channel-scoped incoming webhooks consumed by the `tupynambalucas-communications-notifications` Cloudflare Edge Worker (`platform/communications/notifications/`).
- Operates with zero persistent hosting in REST control-plane mode (`https://discord.com/api/v10`).

## Security & Privilege Separation

- Permission bitfield `19099617980159` grants Tier-1 Control Plane permissions (including `ADMINISTRATOR`, `MANAGE_GUILD`, `MANAGE_CHANNELS`, `MANAGE_ROLES`, `MANAGE_WEBHOOKS`, and `VIEW_AUDIT_LOG`) required by Discord REST API v10 for native `COMMUNITY` enablement and RBAC overwrite reconciliation, with all Privileged Gateway Intents disabled and `Public Bot: OFF`.
- `DISCORD_BOT_TOKEN` is stored exclusively in Infisical Cloud (`/communications/discord`) and never injected into production Cloudflare Workers.

## Compliance

- Terms of Service: `https://identity-portal.tupynambalucas.dev/terms`
- Privacy Policy: `https://identity-portal.tupynambalucas.dev/privacy`

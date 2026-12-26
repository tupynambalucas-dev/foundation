import { defineApp } from '@tupynambalucas-dev/identity-core';

export default defineApp({
  slug: 'org-ops',
  provider: 'discord',
  scope: 'org',
  summary:
    'Modular Serverless Discord Ops Slash-Commands Application (Ed25519 HTTP Interactions) for internal /status, /drift, /pr, and /deploy operations on tupynambalucas.dev.',
  config: {
    app_name: 'tupynambalucas-org-ops',
    application_id: '1581000517096570933',
    team_id: '1582260665576587364',
    permissions_bitfield: '2147568640',
    permissions: [
      'VIEW_CHANNEL',
      'SEND_MESSAGES',
      'EMBED_LINKS',
      'READ_MESSAGE_HISTORY',
      'USE_APPLICATION_COMMANDS',
    ],
    oauth_scopes: ['bot', 'applications.commands'],
    public_bot: false,
    tags: ['ops', 'slash-commands', 'devops', 'serverless'],
    hosting_mode: 'http-interactions',
    interactions_endpoint_url: 'https://discord.tupynambalucas.dev/api/interactions/org-ops',
    consumers: ['platform/communications/discord'],
    branding: {
      homepage_url: 'https://identity-portal.tupynambalucas.dev/apps/org-ops',
      privacy_policy_url: 'https://identity-portal.tupynambalucas.dev/privacy',
      terms_of_service_url: 'https://identity-portal.tupynambalucas.dev/terms',
    },
  },
  portal: {
    order: 8,
    displayProvider: 'discord',
    tier: 'Bot Application',
    displayName: 'tupynambalucas-org-ops',
    secretPrefix: 'ORG_OPS',
    infisicalPath: '/communications/discord',
    landingUrl: '/apps/org-ops',
    page: {
      subtitle: 'Modular Serverless Ops Slash-Commands Bot (HTTP Interactions Ed25519)',
      identityType: 'Discord Application (Tier 3 — Serverless Ops Interactions)',
      highlights: [
        {
          title: '100% Stateless Serverless Edge',
          description:
            'Receives Discord Slash Commands (/status, /drift, /pr, /deploy) via Ed25519-verified HTTP Interactions on Cloudflare Workers with zero Gateway WebSocket and zero Privileged Intents.',
        },
        {
          title: 'Minimal Read/Reply Footprint',
          description:
            'Scoped strictly to VIEW_CHANNEL, SEND_MESSAGES, EMBED_LINKS, READ_MESSAGE_HISTORY, and USE_APPLICATION_COMMANDS (bitfield 2147568640).',
        },
        {
          title: 'Clean Separation of Duties',
          description:
            'Decouples interactive engineering workflows from Tier 1 Control Plane (org-comms) and Tier 2 Community Lifecycle (org-community).',
        },
      ],
      externalDocsUrl: 'https://docs.discord.com/developers/interactions/receiving-and-responding',
      externalDocsLabel: 'Discord HTTP Interactions Documentation',
    },
  },
});

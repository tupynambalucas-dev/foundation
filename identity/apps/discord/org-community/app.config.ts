import { defineApp } from '@tupynambalucas-dev/identity-core';

export default defineApp({
  slug: 'org-community',
  provider: 'discord',
  scope: 'org',
  summary:
    'Modular Discord Community & Member Lifecycle Bot for welcome/departure notifications, Code of Conduct onboarding, threads, and scheduled events on tupynambalucas.dev.',
  config: {
    app_name: 'tupynambalucas-org-community',
    application_id: '1581000101382459445',
    team_id: '1582260665576587364',
    permissions_bitfield: '19028852730944',
    permissions: [
      'ADD_REACTIONS',
      'VIEW_CHANNEL',
      'SEND_MESSAGES',
      'MANAGE_MESSAGES',
      'EMBED_LINKS',
      'ATTACH_FILES',
      'READ_MESSAGE_HISTORY',
      'USE_APPLICATION_COMMANDS',
      'MANAGE_EVENTS',
      'MANAGE_THREADS',
      'CREATE_PUBLIC_THREADS',
      'SEND_MESSAGES_IN_THREADS',
      'MODERATE_MEMBERS',
      'CREATE_EVENTS',
    ],
    oauth_scopes: ['bot', 'applications.commands'],
    public_bot: false,
    tags: ['community', 'onboarding', 'moderation', 'events'],
    hosting_mode: 'gateway',
    consumers: ['platform/communications/discord'],
    branding: {
      homepage_url: 'https://identity-portal.tupynambalucas.dev/apps/org-community',
      privacy_policy_url: 'https://identity-portal.tupynambalucas.dev/privacy',
      terms_of_service_url: 'https://identity-portal.tupynambalucas.dev/terms',
    },
  },
  portal: {
    order: 7,
    displayProvider: 'discord',
    tier: 'Bot Application',
    displayName: 'tupynambalucas-org-community',
    secretPrefix: 'ORG_COMMUNITY',
    infisicalPath: '/communications/discord',
    landingUrl: '/apps/org-community',
    page: {
      subtitle: 'Modular Discord Community & Member Lifecycle Bot (Gateway GUILD_MEMBERS)',
      identityType: 'Discord Bot Application (Tier 2 — Community & Lifecycle)',
      highlights: [
        {
          title: 'Member Join & Departure Lifecycle',
          description:
            'Subscribes exclusively to GUILD_MEMBERS Gateway events (GUILD_MEMBER_ADD / GUILD_MEMBER_REMOVE) to greet new members in #member-arrivals and log departures in private #member-audit.',
        },
        {
          title: 'Strict Least-Privilege Community Scope',
          description:
            'Holds zero Administrator, Manage Guild, or Manage Roles permissions. Confined strictly to community messaging, Code of Conduct onboarding, threads, scheduled events, and timeouts.',
        },
        {
          title: 'Edge-Native Gateway Architecture',
          description:
            'Designed to run on Cloudflare Workers + Durable Objects (WebSocket Hibernation) or lightweight K8s pod under platform/communications/discord/, isolated from the stateless notifications Worker.',
        },
      ],
      externalDocsUrl: 'https://docs.discord.com/developers/events/gateway',
      externalDocsLabel: 'Discord Gateway Documentation',
    },
  },
});

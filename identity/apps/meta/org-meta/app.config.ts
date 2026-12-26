import { defineApp } from '@tupynambalucas-dev/identity-core';

export default defineApp({
  slug: 'org-meta',
  provider: 'meta',
  scope: 'org',
  summary:
    'Corporate Meta Graph API v21+ application governing outbound WhatsApp Business HSM templates and Instagram Business editorial publishing for tupynambalucas.dev.',
  config: {
    app_name: 'tupynambalucas-org-meta',
    graph_api_version: 'v21.0',
    webhook_callback_url: 'https://meta.tupynambalucas.dev/api/webhooks/meta',
    products: ['whatsapp', 'instagram'],
    permissions: [
      'whatsapp_business_management',
      'whatsapp_business_messaging',
      'instagram_basic',
      'instagram_content_publish',
      'pages_show_list',
      'pages_read_engagement',
    ],
    forbidden_permissions: [
      'ads_management',
      'pages_manage_ads',
      'business_management',
      'instagram_manage_messages',
    ],
    consumers: ['platform/communications/meta', 'agent-mesh/meta'],
    branding: {
      homepage_url: 'https://identity-portal.tupynambalucas.dev/apps/org-meta',
      privacy_policy_url: 'https://identity-portal.tupynambalucas.dev/privacy',
      terms_of_service_url: 'https://identity-portal.tupynambalucas.dev/terms',
      data_deletion_url: 'https://identity-portal.tupynambalucas.dev/data-deletion',
    },
  },
  portal: {
    order: 9,
    displayProvider: 'meta',
    tier: 'Meta Business App',
    displayName: 'tupynambalucas-org-meta',
    secretPrefix: 'ORG_META',
    infisicalPath: '/communications/meta',
    landingUrl: '/apps/org-meta',
    page: {
      subtitle:
        'Corporate Meta Graph API v21+ Application (WhatsApp HSM Outbound & Instagram Editorial)',
      identityType: 'Meta Business App (tupynambalucas.dev)',
      highlights: [
        {
          title: 'Tenant Zero Boundary Enforcement',
          description:
            'Strictly scoped to outbound WhatsApp HSM templates and Instagram Business editorial publishing; 1:1 conversational support runs exclusively inside ecosystem/commercial/omnichannel.',
        },
        {
          title: 'Cryptographic Webhook Security',
          description:
            'Every inbound status webhook delivered to https://meta.tupynambalucas.dev/api/webhooks/meta is verified via constant-time HMAC-SHA256 (X-Hub-Signature-256) over the raw request body.',
        },
        {
          title: 'Zero-Leak Infisical Governance',
          description:
            'System User tokens (META_SYSTEM_USER_TOKEN) and META_APP_SECRET stay isolated in Infisical (/communications/meta) and Cloudflare Worker Secrets with 180-day rotation.',
        },
      ],
      externalDocsUrl: 'https://developers.facebook.com/docs/graph-api/',
      externalDocsLabel: 'Meta Graph API Documentation',
    },
  },
});

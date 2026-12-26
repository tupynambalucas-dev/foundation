import { defineApp } from '@tupynambalucas-dev/identity-core';

export default defineApp({
  slug: 'cloudflare-access',
  provider: 'github-oauth',
  scope: 'org',
  summary:
    'Organization-owned GitHub OAuth App backing Cloudflare Zero Trust Access SSO with nested GitHub Teams resolution.',
  config: {
    app_name: 'Cloudflare Access (GitHub SSO)',
    client_id: 'Ov23liyVlU5e8jsIupNG',
    homepage_url: 'https://identity-portal.tupynambalucas.dev/apps/cloudflare-access',
    callback_urls: ['https://tupynambalucasdev.cloudflareaccess.com/cdn-cgi/access/callback'],
    device_flow_enabled: false,
    expiring_tokens_enabled: true,
    scopes: ['read:org', 'read:user', 'user:email'],
    consumers: ['Cloudflare Zero Trust Access (tupynambalucasdev.cloudflareaccess.com)'],
    cloudflare_idp_id: '55ba3ead-778e-4f9a-a32a-3366083f39b5',
    cloudflare_idp_name: 'Github',
    branding: {
      homepage_url: 'https://identity-portal.tupynambalucas.dev/apps/cloudflare-access',
      privacy_policy_url: 'https://identity-portal.tupynambalucas.dev/privacy',
      terms_of_service_url: 'https://identity-portal.tupynambalucas.dev/terms',
    },
  },
  portal: {
    order: 150,
    tier: 'OAuth App',
    displayName: 'Cloudflare Access (GitHub SSO)',
    landingUrl: '/apps/cloudflare-access',
    page: {
      subtitle: 'Organization GitHub OAuth App (Zero Trust IdP)',
      identityType: 'GitHub OAuth App (Manual UI + Cloudflare IdP Drift Audit)',
      highlights: [
        {
          title: 'Nested GitHub Teams Authorization',
          description:
            'Resolves all 9 organizational GitHub Teams (lead-architects, core-maintainers, security-managers, infra-ops, engineering, core-engineers, technical-writers, creative-team, contractors) directly into Cloudflare Access policies.',
        },
        {
          title: 'Read-Only Cloudflare IdP Drift Audit',
          description:
            'Audited continuously against Cloudflare Zero Trust /access/identity_providers using a dedicated least-privilege read-only token without ever reading or rotating client_secret.',
        },
      ],
      externalDocsUrl: 'https://github.com/organizations/tupynambalucas-dev/settings/applications',
      externalDocsLabel: 'GitHub Organization OAuth Apps Settings',
    },
  },
});

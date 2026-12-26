import { defineApp } from '@tupynambalucas-dev/identity-core';

export default defineApp({
  slug: 'org-sso',
  provider: 'gcloud',
  scope: 'org',
  summary:
    'Tier-0 Google Cloud Identity & SSO project hosting the Internal OAuth 2.0 Web Client for Cloudflare Access and keyless GitHub Actions Workload Identity Federation.',
  config: {
    app_name: 'tupynambalucas-org-sso',
    client_type: 'web',
    project_id: 'tupynambalucas-sso',
    support_email: 'support@tupynambalucas.dev',
    enabled_apis: [
      'admin.googleapis.com',
      'cloudidentity.googleapis.com',
      'iam.googleapis.com',
      'iamcredentials.googleapis.com',
      'sts.googleapis.com',
    ],
    identities: {
      oauth_web: {
        name: 'Cloudflare Access Google Workspace SSO',
        client_id: '1015678507430-rd5te1og5c2mvk603n12ho77kun29oip.apps.googleusercontent.com',
        audience: 'internal',
        javascript_origins: ['https://tupynambalucasdev.cloudflareaccess.com'],
        redirect_uris: ['https://tupynambalucasdev.cloudflareaccess.com/cdn-cgi/access/callback'],
        consumers: ['Cloudflare Zero Trust Access (tupynambalucasdev.cloudflareaccess.com)'],
      },
      service_account: {
        account_id: 'identity-group-sync',
        email: 'identity-group-sync@tupynambalucas-sso.iam.gserviceaccount.com',
        consumers: [
          'foundation/.github/workflows/sync-identity-groups.yml',
          'agent-mesh/google-admin',
        ],
      },
    },
    branding: {
      homepage_url: 'https://identity-portal.tupynambalucas.dev/apps/org-sso',
      privacy_policy_url: 'https://identity-portal.tupynambalucas.dev/privacy',
      terms_of_service_url: 'https://identity-portal.tupynambalucas.dev/terms',
      authorized_domains: ['tupynambalucas.dev'],
    },
    scopes: [
      {
        scope: 'openid',
        description:
          'OpenID Connect identity verification for internal @tupynambalucas.dev organizational accounts.',
        required: true,
      },
      {
        scope: 'email',
        description:
          'Resolves primary organizational email address for Cloudflare Zero Trust Access policy evaluation.',
        required: true,
      },
      {
        scope: 'profile',
        description: 'Resolves basic display profile for internal SSO sessions.',
        required: true,
      },
      {
        scope: 'https://www.googleapis.com/auth/cloud-identity.groups',
        description:
          'Keyless OIDC reconciliation of Cloud Identity Free Security Groups mirrored from GitHub Teams (no DWD).',
        required: false,
      },
    ],
  },
  portal: {
    order: 4,
    displayProvider: 'workspace',
    tier: 'OAuth App',
    displayName: 'tupynambalucas-org-sso',
    secretPrefix: 'GCLOUD_ORG_SSO_',
    infisicalPath: '/gcloud',
    clientId: '1015678507430-rd5te1og5c2mvk603n12ho77kun29oip.apps.googleusercontent.com',
    landingUrl: '/apps/org-sso',
    page: {
      subtitle: 'Tier-0 Organizational SSO, Cloud Identity Groups & WIF Federation',
      identityType: 'Google Auth Platform Internal OAuth 2.0 Web Client + Keyless OIDC WIF',
      highlights: [
        {
          title: 'Internal Google Workspace SSO (Cloudflare Access)',
          description:
            'Restricts sign-in strictly to @tupynambalucas.dev Cloud Identity Free accounts and resolves Security Groups into Cloudflare Zero Trust Access policies.',
        },
        {
          title: 'Keyless GitHub OIDC Workload Identity Federation',
          description:
            'Hosts the github-actions WIF Pool and OIDC Provider powering zero-key group reconciliation (identity-group-sync) and OpenTofu IaC (iac-foundation-plan/apply).',
        },
        {
          title: 'Zero Domain-Wide Delegation (DWD)',
          description:
            'Reconciles Cloud Identity Groups via native Groups Administrator role assignment without Super Admin or DWD exposure.',
        },
      ],
      externalDocsUrl:
        'https://developers.cloudflare.com/cloudflare-one/identity/idp-integration/gsuite/',
      externalDocsLabel: 'Cloudflare Zero Trust Google Workspace IdP Docs',
    },
  },
});

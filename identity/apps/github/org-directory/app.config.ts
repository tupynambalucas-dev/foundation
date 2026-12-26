import { defineApp } from '@tupynambalucas-dev/identity-core';

export default defineApp({
  slug: 'org-directory',
  provider: 'github',
  scope: 'org',
  summary:
    'Keyless OIDC directory sync plane (Tier 2C). Holds strictly read-only organization members access with zero private keys to reconcile GitHub Teams into Google Cloud Identity Groups.',
  config: {
    name: 'tupynambalucas-org-directory',
    url: 'https://identity-portal.tupynambalucas.dev/apps/org-directory',
    hook_attributes: {
      url: 'https://identity-portal.tupynambalucas.dev/webhooks/github',
      active: false,
    },
    redirect_url: 'https://identity-portal.tupynambalucas.dev/api/github/callback',
    public: false,
    default_permissions: {
      members: 'read',
      metadata: 'read',
    },
    default_events: [],
    authentication: 'workload-federation',
  },
  portal: {
    order: 4,
    tier: 'Tier 2',
    secretPrefix: 'DIRECTORY',
    infisicalPath: '/directory',
    fallbackAppId: '6405702',
    page: {
      subtitle: 'Keyless OIDC Directory Sync Identity (Read-Only Organization Teams)',
      identityType: 'GitHub App (Tier 2C — Directory Sync Plane, Zero Private Keys)',
      highlights: [
        {
          title: '100% Keyless Workload Federation (OIDC)',
          description:
            'Authenticates exclusively via GitHub App Workload Federation from foundation/.github/workflows/sync-identity-groups.yml on main with zero generated PEM private keys.',
        },
        {
          title: 'Ultra-Least-Privilege Read-Only Scope',
          description:
            'Holds strictly Organization Members (read) and Repository Metadata (read) with zero write permissions across all repositories and organization settings.',
        },
      ],
      externalDocsUrl:
        'https://docs.github.com/en/apps/creating-github-apps/registering-a-github-app/creating-a-workload-federation-policy-for-a-github-app',
      externalDocsLabel: 'GitHub App Workload Federation Documentation',
    },
  },
});

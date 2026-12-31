import { defineApp } from '@tupynambalucas-dev/identity-core';

export default defineApp({
  slug: 'org-provisioner',
  provider: 'github',
  scope: 'org',
  summary:
    'Keyless OIDC repository provisioning plane (Tier 2D). Scaffolds and reconciles distribution repositories (gh-*) with zero private keys and zero access to org RBAC or secrets.',
  config: {
    name: 'tupynambalucas-org-provisioner',
    url: 'https://identity-portal.tupynambalucas.dev/apps/org-provisioner',
    hook_attributes: {
      url: 'https://identity-portal.tupynambalucas.dev/webhooks/github',
      active: false,
    },
    redirect_url: 'https://identity-portal.tupynambalucas.dev/api/github/callback',
    public: false,
    default_permissions: {
      administration: 'write',
      contents: 'write',
      metadata: 'read',
      organization_custom_properties: 'write',
      repository_creation: 'write',
      repository_custom_properties: 'write',
    },
    default_events: [],
    authentication: 'workload-federation',
  },
  portal: {
    order: 5,
    tier: 'Tier 2',
    secretPrefix: 'PROVISIONER',
    infisicalPath: '/provisioning',
    fallbackAppId: '6487861',
    page: {
      subtitle: 'Keyless OIDC Repository Provisioning Identity (Distribution Repos)',
      identityType: 'GitHub App (Tier 2D — Repository Provisioning Plane, Zero Private Keys)',
      highlights: [
        {
          title: '100% Keyless Workload Federation (OIDC)',
          description:
            'Authenticates exclusively via GitHub App Workload Federation from foundation/.github/workflows/provision-gh-extensions.yml on main with zero generated PEM private keys.',
        },
        {
          title: 'Isolated Provisioning Blast Radius',
          description:
            'Holds strictly repository creation, repository administration, contents, and repository custom properties with zero access to organization members, RBAC, or organization secrets.',
        },
      ],
      externalDocsUrl:
        'https://docs.github.com/en/apps/creating-github-apps/registering-a-github-app/creating-a-workload-federation-policy-for-a-github-app',
      externalDocsLabel: 'GitHub App Workload Federation Documentation',
    },
  },
});

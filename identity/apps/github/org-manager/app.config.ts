import { defineApp } from '@tupynambalucas-dev/identity-core';

export default defineApp({
  slug: 'org-manager',
  provider: 'github',
  scope: 'org',
  summary:
    'Sovereign organizational governance, corporate security auditing, RBAC, branch protection rulesets, and team synchronization.',
  config: {
    name: 'tupynambalucas-org-manager',
    url: 'https://identity-portal.tupynambalucas.dev/apps/org-manager',
    hook_attributes: {
      url: 'https://identity-portal.tupynambalucas.dev/webhooks/github',
      active: false,
    },
    redirect_url: 'https://identity-portal.tupynambalucas.dev/api/github/callback',
    public: false,
    default_permissions: {
      actions_variables: 'write',
      administration: 'write',
      dependabot_secrets: 'write',
      environments: 'write',
      members: 'write',
      metadata: 'read',
      organization_actions_variables: 'write',
      organization_administration: 'write',
      organization_custom_org_roles: 'write',
      organization_custom_properties: 'write',
      organization_custom_roles: 'write',
      organization_events: 'read',
      organization_plan: 'read',
      organization_projects: 'write',
      organization_secrets: 'write',
      repository_creation: 'write',
      repository_custom_properties: 'write',
      secret_scanning_alerts: 'write',
      secrets: 'write',
      security_events: 'write',
      vulnerability_alerts: 'write',
    },
    default_events: [],
    authentication: 'private-key',
  },
  portal: {
    order: 1,
    tier: 'Tier 1',
    secretPrefix: 'ORG_MANAGER',
    infisicalPath: '/governance',
    fallbackAppId: '5648756',
    botUserId: 353527435,
    page: {
      subtitle: 'Sovereign Organizational Governance & Machine Identity Operator',
      identityType: 'GitHub App (Tier 1 — Executive Governance Plane)',
      highlights: [
        {
          title: 'RBAC & Team Administration',
          description:
            'Programmatic management of functional teams (lead-architects, security-managers, infra-ops, core-engineers) and organization branch rulesets.',
        },
        {
          title: 'Custody & Vaulting (/governance)',
          description:
            '2048-bit RSA private key isolated in Infisical Cloud (/governance) minting ephemeral 60-minute Installation Access Tokens for authorized governance runners and MCPs.',
        },
      ],
    },
  },
});

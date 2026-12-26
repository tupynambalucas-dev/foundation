import { defineApp } from '@tupynambalucas-dev/identity-core';

export default defineApp({
  slug: 'org-automation',
  provider: 'github',
  scope: 'org',
  summary:
    'CI/CD execution and delivery plane for hermetic testing, container packaging, package publishing, and automated release PRs.',
  config: {
    name: 'tupynambalucas-org-automation',
    url: 'https://identity-portal.tupynambalucas.dev/apps/org-automation',
    hook_attributes: {
      url: 'https://identity-portal.tupynambalucas.dev/webhooks/github',
      active: false,
    },
    redirect_url: 'https://identity-portal.tupynambalucas.dev/api/github/callback',
    public: false,
    default_permissions: {
      actions: 'write',
      artifact_metadata: 'write',
      attestations: 'write',
      checks: 'write',
      contents: 'write',
      deployments: 'write',
      environments: 'write',
      issues: 'write',
      metadata: 'read',
      packages: 'write',
      pull_requests: 'write',
      secret_scanning_alerts: 'read',
      statuses: 'write',
      vulnerability_alerts: 'read',
      workflows: 'write',
    },
    default_events: [],
    authentication: 'private-key',
  },
  portal: {
    order: 2,
    tier: 'Tier 2',
    secretPrefix: 'AUTOMATION',
    infisicalPath: '/delivery',
    fallbackAppId: '5650100',
    botUserId: 353557933,
    canOpenAutomatedPrs: true,
    page: {
      subtitle: 'Autonomous CI/CD Delivery & Release Automation Identity',
      identityType: 'GitHub App (Tier 2A — Delivery Plane)',
      highlights: [
        {
          title: 'Release Please & Package Publishing',
          description:
            'Orchestrates release PRs, signed tags, Docusaurus changelogs, and GitHub Packages publishing with SLSA provenance attestations.',
        },
        {
          title: 'Separation of Duties (SoD)',
          description:
            'Strictly isolated from organization administration and PR approvals (delegated exclusively to org-guardian).',
        },
      ],
    },
  },
});

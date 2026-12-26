import { defineApp } from '@tupynambalucas-dev/identity-core';

export default defineApp({
  slug: 'org-guardian',
  provider: 'github',
  scope: 'org',
  summary:
    'Protection, audit, and Separation of Duties plane. Evaluates all 7 Quality Gates, SSH signatures, semantic commits, and file confinement for autonomous PR approval.',
  config: {
    name: 'tupynambalucas-org-guardian',
    url: 'https://identity-portal.tupynambalucas.dev/apps/org-guardian',
    hook_attributes: {
      url: 'https://identity-portal.tupynambalucas.dev/webhooks/github',
      active: true,
    },
    redirect_url: 'https://identity-portal.tupynambalucas.dev/api/github/callback',
    public: false,
    default_permissions: {
      checks: 'read',
      contents: 'write',
      issues: 'write',
      metadata: 'read',
      pull_requests: 'write',
      security_events: 'read',
      statuses: 'read',
      vulnerability_alerts: 'read',
    },
    default_events: ['pull_request', 'pull_request_review', 'check_suite', 'check_run'],
    authentication: 'private-key',
  },
  portal: {
    order: 3,
    tier: 'Tier 2',
    secretPrefix: 'GUARDIAN',
    infisicalPath: '/protection',
    fallbackAppId: '5959745',
    botUserId: 362146655,
    isPrApprover: true,
    page: {
      subtitle: 'Autonomous PR Quality Gate & Security Compliance Guardian',
      identityType: 'GitHub App (Tier 2B — Protection Plane)',
      highlights: [
        {
          title: '7-Gate Autonomous Verification',
          description:
            'Evaluates CI/CodeQL checks, SSH commit signatures, immutable Bot User ID RBAC, Secret Scanning, Conventional Commits, and bot file confinement.',
        },
        {
          title: 'Separation of Duties (SoD)',
          description:
            'Submits formal PR approvals via Cloudflare Workflows without org administration privileges and strictly isolated from org-automation.',
        },
      ],
    },
  },
});

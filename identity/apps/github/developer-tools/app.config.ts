import { defineApp } from '@tupynambalucas-dev/identity-core';

export default defineApp({
  slug: 'developer-tools',
  provider: 'github',
  scope: 'dev',
  summary:
    'Interactive workstation automation, CLI extensions (gh tl), autonomous agents (Antigravity), and OAuth Device-Flow branch workflows.',
  config: {
    name: 'tupynambalucas-developer-tools',
    url: 'https://identity-portal.tupynambalucas.dev/apps/developer-tools',
    hook_attributes: {
      url: 'https://identity-portal.tupynambalucas.dev/webhooks/github',
      active: false,
    },
    redirect_url: 'https://identity-portal.tupynambalucas.dev/api/github/callback',
    public: false,
    default_permissions: {
      actions: 'read',
      checks: 'read',
      contents: 'write',
      deployments: 'read',
      discussions: 'write',
      issues: 'write',
      members: 'read',
      metadata: 'read',
      organization_events: 'read',
      pull_requests: 'write',
      statuses: 'read',
      workflows: 'write',
    },
    default_events: [],
    authentication: 'oauth-user',
  },
  portal: {
    order: 5,
    tier: 'Tier 3',
    secretPrefix: 'DEVELOPER_TOOLS',
    infisicalPath: '/workstation',
    fallbackAppId: '5650238',
    botUserId: 353560338,
    page: {
      subtitle: 'Interactive Developer Tooling & Workstation Self-Service Identity',
      identityType: 'GitHub App (Tier 3 — OAuth Device-Flow)',
      highlights: [
        {
          title: 'Zero Static PATs',
          description:
            'OAuth Device-Flow authentication issuing 8-hour User Access Tokens (UAT) for CLI extensions (gh-tl) and workstation workflows.',
        },
        {
          title: 'Intersection of Rights',
          description:
            "Operates strictly at the intersection of declared App scopes and the individual developer's RBAC permissions.",
        },
      ],
    },
  },
});

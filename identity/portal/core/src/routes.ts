export type { IGitHubAppTierSpec } from './schemas/app.schema';

export const GITHUB_ORG_SLUG = 'tupynambalucas-dev';

export const PORTAL_PAGE_ROUTES = {
  home: '/',
  privacy: '/privacy',
  terms: '/terms',
  dataDeletion: '/data-deletion',
  adminDrift: '/admin/drift',
  appDetailPrefix: '/apps/',
} as const;

export const PORTAL_API_ROUTES = {
  health: '/api/health',
  appsStatus: '/api/apps/status',
  adminDrift: '/api/admin/drift',
  adminAppDriftPrefix: '/api/admin/apps/',
  githubProvision: '/api/github/provision',
  githubCallback: '/api/github/callback',
  githubWebhook: '/webhooks/github',
  turnstileVerify: '/api/turnstile/verify',
} as const;

import { getCompiledProviderManifest } from '@tupynambalucas-dev/identity-apps';
import { PORTAL_API_ROUTES } from '@tupynambalucas-dev/identity-core';
import { requireCloudflareAccess } from './github/access';
import { handleAppsStatus } from './github/apps-status';
import { handleGitHubManifestCallback } from './github/callback';
import { handleAdminAppDrift, handleAdminDrift } from './github/drift';
import { handleGitHubManifestProvision } from './github/provision';
import { runScheduledDriftAudit } from './github/scheduled-drift';
import { handleGitHubWebhook } from './github/webhooks';
import { handleTurnstileVerify } from './security/turnstile';
import type { PortalEnv } from './types';

export { PrGateEvaluatorWorkflow } from './workflows/pr-gate-evaluator';

function applySecurityHeaders(response: Response): Response {
  const newHeaders = new Headers(response.headers);
  newHeaders.set('X-Content-Type-Options', 'nosniff');
  newHeaders.set('X-Frame-Options', 'DENY');
  newHeaders.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  newHeaders.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
  newHeaders.set('Permissions-Policy', 'interest-cohort=()');

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers: newHeaders,
  });
}

export default {
  async fetch(request: Request, env: PortalEnv): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === PORTAL_API_ROUTES.health) {
      return applySecurityHeaders(
        Response.json({
          status: 'ok',
          service: 'tupynambalucas-identity-portal',
          workflowsBound: Boolean(env.PR_GATE_WORKFLOW),
        })
      );
    }

    if (url.pathname === PORTAL_API_ROUTES.appsStatus) {
      const res = await handleAppsStatus(request, env);
      return applySecurityHeaders(res);
    }

    if (url.pathname === PORTAL_API_ROUTES.adminDrift) {
      const res = await handleAdminDrift(request, env);
      return applySecurityHeaders(res);
    }

    if (
      url.pathname.startsWith(PORTAL_API_ROUTES.adminAppDriftPrefix) &&
      url.pathname.endsWith('/manifest.json')
    ) {
      const accessError = await requireCloudflareAccess(request, env);
      if (accessError) {
        return applySecurityHeaders(accessError);
      }
      const rest = url.pathname
        .slice(PORTAL_API_ROUTES.adminAppDriftPrefix.length, -'/manifest.json'.length)
        .trim();
      const parts = rest.split('/').filter(Boolean);
      if (parts.length === 2) {
        const compiled = getCompiledProviderManifest(parts[0], parts[1]);
        if (!compiled) {
          return applySecurityHeaders(
            Response.json({ error: `App '${parts[0]}/${parts[1]}' not found.` }, { status: 404 })
          );
        }
        return applySecurityHeaders(
          Response.json(compiled, {
            headers: { 'Cache-Control': 'no-store' },
          })
        );
      }
    }

    if (
      url.pathname.startsWith(PORTAL_API_ROUTES.adminAppDriftPrefix) &&
      url.pathname.endsWith('/drift')
    ) {
      const slug = url.pathname
        .slice(PORTAL_API_ROUTES.adminAppDriftPrefix.length, -'/drift'.length)
        .trim();
      if (slug.length > 0 && !slug.includes('/')) {
        const res = await handleAdminAppDrift(request, slug, env);
        return applySecurityHeaders(res);
      }
    }

    if (url.pathname === PORTAL_API_ROUTES.githubWebhook) {
      const res = await handleGitHubWebhook(request, env);
      return applySecurityHeaders(res);
    }

    if (url.pathname === PORTAL_API_ROUTES.githubProvision) {
      const res = await handleGitHubManifestProvision(request, env);
      return applySecurityHeaders(res);
    }

    if (url.pathname === PORTAL_API_ROUTES.githubCallback) {
      const res = await handleGitHubManifestCallback(request, env);
      return applySecurityHeaders(res);
    }

    if (url.pathname === PORTAL_API_ROUTES.turnstileVerify) {
      const res = await handleTurnstileVerify(request, env);
      return applySecurityHeaders(res);
    }

    // Fallback to static SPA assets built by identity/portal/web (../web/dist)
    const assetResponse = await env.ASSETS.fetch(request);
    return applySecurityHeaders(assetResponse);
  },

  async scheduled(
    _controller: ScheduledController,
    env: PortalEnv,
    ctx: ExecutionContext
  ): Promise<void> {
    ctx.waitUntil(runScheduledDriftAudit(env));
  },
};

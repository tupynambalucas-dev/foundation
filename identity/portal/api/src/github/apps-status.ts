import type { IAppsStatusResponse } from '@tupynambalucas-dev/identity-portal-core';
import type { PortalEnv } from '../types';
import { evaluateAllTiers, type EvaluateDriftOptions } from './drift';

const CACHE_TTL_SECONDS = 60;

/**
 * Handles GET /api/apps/status returning public-safe live status (synced | drifted | unprovisioned)
 * for all organizational GitHub Apps without exposing private drift diffs.
 * Applies 60-second Cloudflare edge caching via caches.default.
 */
export async function handleAppsStatus(
  request: Request,
  env?: PortalEnv,
  fetcherOrOptions?: typeof fetch | EvaluateDriftOptions
): Promise<Response> {
  if (request.method !== 'GET') {
    return Response.json({ error: 'Method not allowed' }, { status: 405 });
  }

  const edgeCache =
    typeof caches !== 'undefined' ? (caches as unknown as { default?: Cache }).default : undefined;
  const cacheKey = new Request(request.url, { method: 'GET' });

  if (edgeCache) {
    const cached = await edgeCache.match(cacheKey);
    if (cached) {
      return cached;
    }
  }

  const options: EvaluateDriftOptions =
    typeof fetcherOrOptions === 'function'
      ? { fetcher: fetcherOrOptions }
      : fetcherOrOptions || {};

  const { checkedAt, results } = await evaluateAllTiers(env, options);
  const payload: IAppsStatusResponse = {
    checkedAt,
    apps: results.map((item) => item.liveStatus),
  };

  const response = new Response(JSON.stringify(payload), {
    status: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': `public, max-age=${CACHE_TTL_SECONDS}, s-maxage=${CACHE_TTL_SECONDS * 2}, stale-while-revalidate=${CACHE_TTL_SECONDS}`,
    },
  });

  if (edgeCache) {
    await edgeCache.put(cacheKey, response.clone());
  }

  return response;
}

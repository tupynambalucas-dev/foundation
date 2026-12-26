import {
  DISCORD_APP_TIERS,
  GITHUB_APP_TIERS,
  GITHUB_MANIFESTS_BY_SLUG,
  OAUTH_APP_SPECS,
} from '@tupynambalucas-dev/identity-apps';
import {
  GITHUB_ORG_SLUG,
  type AppLiveState,
  type IAllAppsDriftResponse,
  type IAppDriftDiffItem,
  type IAppDriftReport,
  type IAppLiveStatus,
  type IGitHubAppTierSpec,
} from '@tupynambalucas-dev/identity-core';
import { evaluateAllOAuthApps, evaluateOAuthAppDrift } from '../cloudflare/idp-drift';
import { evaluateAllDiscordTiers, evaluateDiscordTierDrift } from '../discord/drift';
import { listInfisicalSecrets } from '../infisical/client';
import type { PortalEnv } from '../types';
import { requireCloudflareAccess } from './access';
import { GITHUB_API_VERSION, mintInstallationToken, signGitHubAppJwt } from './jwt';

export interface LiveGitHubAppPayload {
  id?: number;
  slug?: string;
  name?: string;
  description?: string | null;
  external_url?: string | null;
  html_url?: string | null;
  permissions?: Record<string, string>;
  events?: string[];
}

export interface LiveGitHubHookPayload {
  url?: string;
  content_type?: string;
  insecure_ssl?: string;
}

export interface TierEvaluationResult {
  liveStatus: IAppLiveStatus;
  driftReport: IAppDriftReport;
}

export interface EvaluateDriftOptions {
  fetcher?: typeof fetch;
  jwtSigner?: (appId: string, privateKeyBase64: string) => Promise<string>;
}

const DEFAULT_HEADERS = {
  Accept: 'application/vnd.github+json',
  'X-GitHub-Api-Version': GITHUB_API_VERSION,
  'User-Agent': 'tupynambalucas-identity-portal/1.0',
} as const;

export function normalizeMarkdownText(value: string | null | undefined): string {
  return (value || '').replace(/\r\n/g, '\n').trim();
}

function normalizeUrl(value: string | null | undefined): string {
  return (value || '').trim().replace(/\/+$/, '');
}

function formatPermissionsMap(perms: Record<string, string> | undefined): string {
  if (!perms) return '(none)';
  const entries = Object.entries(perms)
    .filter(([, level]) => Boolean(level))
    .sort(([a], [b]) => a.localeCompare(b));
  if (entries.length === 0) return '(none)';
  return entries.map(([k, v]) => `${k}: ${v}`).join('\n');
}

function formatEventsList(events: string[] | undefined): string {
  if (!events || events.length === 0) return '(none)';
  return [...new Set(events)].sort((a, b) => a.localeCompare(b)).join(', ');
}

function buildSettingsUrl(liveSlug: string | null): string | null {
  if (!liveSlug) return null;
  return `https://github.com/organizations/${GITHUB_ORG_SLUG}/settings/apps/${encodeURIComponent(liveSlug)}`;
}

/**
 * Pure comparison of declared Git SSOT manifest against live GitHub App metadata.
 */
export function computeAppDriftDiffs(
  manifest: Readonly<Record<string, unknown>>,
  liveApp: LiveGitHubAppPayload,
  liveHook?: LiveGitHubHookPayload | null,
  options: { includePrivateFields?: boolean } = {}
): IAppDriftDiffItem[] {
  const diffs: IAppDriftDiffItem[] = [];
  const expectedName = String(manifest.name || '');
  const actualName = String(liveApp.name || '');
  if (expectedName && actualName !== expectedName) {
    diffs.push({
      field: 'name',
      label: 'GitHub App Name',
      expected: expectedName,
      actual: actualName || '(empty)',
      autoReconcilable: false,
      manualInstruction:
        'Open GitHub App General settings, update "GitHub App name" to the expected SSOT value, and save changes.',
    });
  }

  const expectedDesc = normalizeMarkdownText(
    typeof manifest.description === 'string' ? manifest.description : ''
  );
  const actualDesc = normalizeMarkdownText(liveApp.description);
  if (expectedDesc && actualDesc !== expectedDesc) {
    diffs.push({
      field: 'description',
      label: 'Description (Markdown)',
      expected: expectedDesc,
      actual: actualDesc || '(empty)',
      autoReconcilable: false,
      manualInstruction:
        'Copy the canonical Markdown from description.md into the "Description" field in GitHub App General settings.',
    });
  }

  const expectedHomepage = normalizeUrl(typeof manifest.url === 'string' ? manifest.url : '');
  const actualHomepage = normalizeUrl(liveApp.external_url);
  if (expectedHomepage && actualHomepage !== expectedHomepage) {
    diffs.push({
      field: 'homepage_url',
      label: 'Homepage URL',
      expected: expectedHomepage,
      actual: actualHomepage || '(empty)',
      autoReconcilable: false,
      manualInstruction:
        'Update "Homepage URL" in GitHub App General settings to match the canonical portal landing page.',
    });
  }

  if (options.includePrivateFields) {
    const hookAttrs = (manifest.hook_attributes || {}) as {
      url?: string;
      active?: boolean;
    };
    if (hookAttrs.active === true) {
      const expectedHookUrl = normalizeUrl(hookAttrs.url);
      const actualHookUrl = normalizeUrl(liveHook?.url);
      if (expectedHookUrl && actualHookUrl !== expectedHookUrl) {
        diffs.push({
          field: 'webhook_url',
          label: 'Webhook URL',
          expected: expectedHookUrl,
          actual: actualHookUrl || '(inactive or empty)',
          autoReconcilable: true,
          manualInstruction:
            'Update "Webhook URL" in GitHub App General settings or reconcile via PATCH /app/hook/config.',
        });
      }
    }

    const expectedPerms = (manifest.default_permissions || {}) as Record<string, string>;
    const actualPerms = liveApp.permissions || {};
    const expectedPermStr = formatPermissionsMap(expectedPerms);
    const actualPermStr = formatPermissionsMap(actualPerms);
    if (expectedPermStr !== actualPermStr) {
      diffs.push({
        field: 'permissions',
        label: 'Permissions',
        expected: expectedPermStr,
        actual: actualPermStr,
        autoReconcilable: false,
        manualInstruction:
          'Open "Permissions & events" in GitHub App settings, align each repository/organization permission, and accept the updated permissions in organization installations.',
      });
    }

    const expectedEvents = Array.isArray(manifest.default_events)
      ? (manifest.default_events as string[])
      : [];
    const actualEvents = Array.isArray(liveApp.events) ? liveApp.events : [];
    const expectedEventsStr = formatEventsList(expectedEvents);
    const actualEventsStr = formatEventsList(actualEvents);
    if (expectedEventsStr !== actualEventsStr) {
      diffs.push({
        field: 'events',
        label: 'Subscribed Webhook Events',
        expected: expectedEventsStr,
        actual: actualEventsStr,
        autoReconcilable: false,
        manualInstruction:
          'Open "Permissions & events" -> "Subscribe to events" in GitHub App settings and align checked events with manifest.json.',
      });
    }
  }

  return diffs;
}

interface TierCredentials {
  appId: string | null;
  privateKeyBase64: string | null;
}

export async function resolveTierCredentials(
  tier: IGitHubAppTierSpec,
  env: PortalEnv | undefined,
  fetcher: typeof fetch
): Promise<TierCredentials> {
  let appId: string | null = null;
  let privateKeyBase64: string | null = null;

  if (env?.INFISICAL_CLIENT_ID && env?.INFISICAL_CLIENT_SECRET && env?.INFISICAL_PROJECT_ID) {
    try {
      const secrets = await listInfisicalSecrets(
        {
          apiUrl: env.INFISICAL_API_URL,
          clientId: env.INFISICAL_CLIENT_ID,
          clientSecret: env.INFISICAL_CLIENT_SECRET,
          projectId: env.INFISICAL_PROJECT_ID,
          environment: 'prod',
          secretPath: tier.infisicalPath,
        },
        fetcher
      );

      appId = secrets[`${tier.secretPrefix}_APP_ID`] || null;
      privateKeyBase64 =
        secrets[`${tier.secretPrefix}_APP_PRIVATE_KEY_BASE64`] ||
        secrets[`${tier.secretPrefix}_PRIVATE_KEY_BASE64`] ||
        null;
    } catch {
      // Fall through to env fallback or public probe
    }
  }

  // Fallback for Guardian Worker secrets when Infisical is temporarily unavailable
  if (tier.slug === 'org-guardian') {
    if (!appId && env?.GUARDIAN_APP_ID) {
      appId = env.GUARDIAN_APP_ID;
    }
    if (!privateKeyBase64 && env?.GUARDIAN_APP_PRIVATE_KEY_BASE64) {
      privateKeyBase64 = env.GUARDIAN_APP_PRIVATE_KEY_BASE64;
    }
  }

  return { appId, privateKeyBase64 };
}

function buildUnprovisionedResult(
  tier: IGitHubAppTierSpec,
  checkedAt: string
): TierEvaluationResult {
  const state: AppLiveState = 'unprovisioned';
  return {
    liveStatus: {
      slug: tier.slug,
      name: tier.name,
      liveName: null,
      liveSlug: null,
      state,
      provisioned: false,
      driftCount: 0,
      appId: null,
      htmlUrl: null,
      checkedAt,
    },
    driftReport: {
      slug: tier.slug,
      expectedName: tier.name,
      liveName: null,
      liveSlug: null,
      appId: null,
      state,
      settingsUrl: null,
      diffs: [],
      checkedAt,
    },
  };
}

/**
 * Evaluates a single GitHub App tier using immutable App ID JWT authentication (GET /app + GET /app/hook/config)
 * when credentials exist in Infisical, with graceful public fallback for keyless OAuth CLI apps.
 */
export async function evaluateTierDrift(
  tier: IGitHubAppTierSpec,
  env: PortalEnv | undefined,
  checkedAt: string,
  guardianAuthToken: string | null,
  options: EvaluateDriftOptions = {}
): Promise<TierEvaluationResult> {
  const fetcher = options.fetcher || fetch;
  const jwtSigner = options.jwtSigner || signGitHubAppJwt;
  const manifest = GITHUB_MANIFESTS_BY_SLUG[tier.slug] || { name: tier.name };
  const creds = await resolveTierCredentials(tier, env, fetcher);

  // Path 1: Immutable App-ID JWT authentication (immune to slug/name renames)
  if (creds.appId && creds.privateKeyBase64) {
    try {
      const appJwt = await jwtSigner(creds.appId, creds.privateKeyBase64);
      const authHeaders = {
        ...DEFAULT_HEADERS,
        Authorization: `Bearer ${appJwt}`,
      };

      const appRes = await fetcher('https://api.github.com/app', {
        method: 'GET',
        headers: authHeaders,
      });

      if (appRes.status === 401 || appRes.status === 404) {
        return buildUnprovisionedResult(tier, checkedAt);
      }

      if (appRes.ok) {
        const liveApp = (await appRes.json()) as LiveGitHubAppPayload;
        let liveHook: LiveGitHubHookPayload | null = null;

        const hookAttrs = (manifest.hook_attributes || {}) as {
          active?: boolean;
        };
        if (hookAttrs.active === true) {
          try {
            const hookRes = await fetcher('https://api.github.com/app/hook/config', {
              method: 'GET',
              headers: authHeaders,
            });
            if (hookRes.ok) {
              liveHook = (await hookRes.json()) as LiveGitHubHookPayload;
            }
          } catch {
            liveHook = null;
          }
        }

        const diffs = computeAppDriftDiffs(manifest, liveApp, liveHook, {
          includePrivateFields: true,
        });
        const state: AppLiveState = diffs.length > 0 ? 'drifted' : 'synced';
        const resolvedAppId = liveApp.id ? String(liveApp.id) : creds.appId;
        const liveName = liveApp.name || null;
        const liveSlug = liveApp.slug || null;

        return {
          liveStatus: {
            slug: tier.slug,
            name: tier.name,
            liveName,
            liveSlug,
            state,
            provisioned: true,
            driftCount: diffs.length,
            appId: resolvedAppId,
            htmlUrl: liveApp.html_url || null,
            checkedAt,
          },
          driftReport: {
            slug: tier.slug,
            expectedName: tier.name,
            liveName,
            liveSlug,
            appId: resolvedAppId,
            state,
            settingsUrl: buildSettingsUrl(liveSlug),
            diffs,
            checkedAt,
          },
        };
      }
    } catch {
      // Fall through to public probe / vaulted fallback
    }
  }

  // Path 1B: Keyless OIDC Org Installations Audit (GET /orgs/{org}/installations) for workload-federation apps (0 .pem)
  if (tier.authentication === 'workload-federation' && guardianAuthToken) {
    try {
      const instRes = await fetcher(
        `https://api.github.com/orgs/${encodeURIComponent(GITHUB_ORG_SLUG)}/installations?per_page=100`,
        {
          method: 'GET',
          headers: {
            ...DEFAULT_HEADERS,
            Authorization: `Bearer ${guardianAuthToken}`,
          },
        }
      );
      if (instRes.ok) {
        const payload = (await instRes.json()) as {
          installations?: Array<{
            app_id?: number;
            app_slug?: string;
            permissions?: Record<string, string>;
            html_url?: string;
          }>;
        };
        const match = (payload.installations || []).find(
          (inst) =>
            inst.app_slug === tier.name ||
            (creds.appId !== undefined && String(inst.app_id) === creds.appId)
        );
        if (match && match.app_id) {
          const liveApp: LiveGitHubAppPayload = {
            id: match.app_id,
            slug: match.app_slug || tier.name,
            name: match.app_slug || tier.name,
            permissions: match.permissions || {},
            html_url: match.html_url,
          };
          const diffs = computeAppDriftDiffs(manifest, liveApp, null, {
            includePrivateFields: true,
          }).filter((d) => d.field === 'permissions' || d.field === 'name');
          const state: AppLiveState = diffs.length > 0 ? 'drifted' : 'synced';
          const liveSlug = match.app_slug || tier.name;
          return {
            liveStatus: {
              slug: tier.slug,
              name: tier.name,
              liveName: liveSlug,
              liveSlug,
              state,
              provisioned: true,
              driftCount: diffs.length,
              appId: String(match.app_id),
              htmlUrl: match.html_url || null,
              checkedAt,
            },
            driftReport: {
              slug: tier.slug,
              expectedName: tier.name,
              liveName: liveSlug,
              liveSlug,
              appId: String(match.app_id),
              state,
              settingsUrl: buildSettingsUrl(liveSlug),
              diffs,
              checkedAt,
            },
          };
        }
      }
    } catch {
      // Fall through to public probe
    }
  }

  // Path 2: Public /apps/{name} probe (for keyless OAuth CLI apps like developer-tools or unconfigured local dev)
  try {
    const headers: Record<string, string> = { ...DEFAULT_HEADERS };
    if (guardianAuthToken) {
      headers.Authorization = `Bearer ${guardianAuthToken}`;
    }

    const res = await fetcher(`https://api.github.com/apps/${encodeURIComponent(tier.name)}`, {
      method: 'GET',
      headers,
    });

    if (res.status === 200) {
      const liveApp = (await res.json()) as LiveGitHubAppPayload;
      if (liveApp.id) {
        const diffs = computeAppDriftDiffs(manifest, liveApp, null, {
          includePrivateFields: false,
        });
        const state: AppLiveState = diffs.length > 0 ? 'drifted' : 'synced';
        const liveName = liveApp.name || null;
        const liveSlug = liveApp.slug || tier.name;

        return {
          liveStatus: {
            slug: tier.slug,
            name: tier.name,
            liveName,
            liveSlug,
            state,
            provisioned: true,
            driftCount: diffs.length,
            appId: String(liveApp.id),
            htmlUrl: liveApp.html_url || null,
            checkedAt,
          },
          driftReport: {
            slug: tier.slug,
            expectedName: tier.name,
            liveName,
            liveSlug,
            appId: String(liveApp.id),
            state,
            settingsUrl: buildSettingsUrl(liveSlug),
            diffs,
            checkedAt,
          },
        };
      }
    }
  } catch {
    // Fall through
  }

  // If App ID exists in Infisical without a private key and slug probe missed, report drifted rather than unprovisioned
  if (creds.appId) {
    const diffs: IAppDriftDiffItem[] = [
      {
        field: 'name',
        label: 'GitHub App Name / Slug',
        expected: tier.name,
        actual: `(not found publicly at /apps/${tier.name})`,
        autoReconcilable: false,
        manualInstruction:
          'Verify the GitHub App name/slug in organization settings matches manifest.json or vault its RSA private key for full App-ID inspection.',
      },
    ];
    return {
      liveStatus: {
        slug: tier.slug,
        name: tier.name,
        liveName: null,
        liveSlug: null,
        state: 'drifted',
        provisioned: true,
        driftCount: diffs.length,
        appId: creds.appId,
        htmlUrl: null,
        checkedAt,
      },
      driftReport: {
        slug: tier.slug,
        expectedName: tier.name,
        liveName: null,
        liveSlug: null,
        appId: creds.appId,
        state: 'drifted',
        settingsUrl: null,
        diffs,
        checkedAt,
      },
    };
  }

  return buildUnprovisionedResult(tier, checkedAt);
}

async function mintOptionalGuardianToken(env: PortalEnv | undefined): Promise<string | null> {
  if (
    env?.GUARDIAN_APP_ID &&
    env?.GUARDIAN_APP_INSTALLATION_ID &&
    env?.GUARDIAN_APP_PRIVATE_KEY_BASE64
  ) {
    try {
      return await mintInstallationToken({
        appId: env.GUARDIAN_APP_ID,
        installationId: env.GUARDIAN_APP_INSTALLATION_ID,
        privateKeyBase64: env.GUARDIAN_APP_PRIVATE_KEY_BASE64,
        repositories: ['foundation'],
      });
    } catch {
      return null;
    }
  }
  return null;
}

export async function evaluateAllTiers(
  env: PortalEnv | undefined,
  options: EvaluateDriftOptions = {}
): Promise<{ checkedAt: string; results: TierEvaluationResult[] }> {
  const checkedAt = new Date().toISOString();
  const guardianToken = await mintOptionalGuardianToken(env);
  const [githubResults, discordResults, oauthResults] = await Promise.all([
    Promise.all(
      GITHUB_APP_TIERS.map((tier) =>
        evaluateTierDrift(tier, env, checkedAt, guardianToken, options)
      )
    ),
    evaluateAllDiscordTiers(env, checkedAt, options),
    evaluateAllOAuthApps(env, options.fetcher),
  ]);
  return { checkedAt, results: [...githubResults, ...discordResults, ...oauthResults] };
}

/**
 * Handles GET /api/admin/drift (protected by Cloudflare Access).
 */
export async function handleAdminDrift(
  request: Request,
  env: PortalEnv,
  options: EvaluateDriftOptions = {}
): Promise<Response> {
  if (request.method !== 'GET') {
    return Response.json({ error: 'Method not allowed' }, { status: 405 });
  }

  const accessError = await requireCloudflareAccess(request, env, options.fetcher);
  if (accessError) {
    return accessError;
  }

  const { checkedAt, results } = await evaluateAllTiers(env, options);
  const payload: IAllAppsDriftResponse = {
    checkedAt,
    apps: results.map((r) => r.driftReport),
  };

  return Response.json(payload, {
    status: 200,
    headers: { 'Cache-Control': 'no-store' },
  });
}

/**
 * Handles GET /api/admin/apps/:slug/drift (protected by Cloudflare Access).
 */
export async function handleAdminAppDrift(
  request: Request,
  slug: string,
  env: PortalEnv,
  options: EvaluateDriftOptions = {}
): Promise<Response> {
  if (request.method !== 'GET') {
    return Response.json({ error: 'Method not allowed' }, { status: 405 });
  }

  const accessError = await requireCloudflareAccess(request, env, options.fetcher);
  if (accessError) {
    return accessError;
  }

  const tier = GITHUB_APP_TIERS.find((item) => item.slug === slug);
  if (tier) {
    const checkedAt = new Date().toISOString();
    const guardianToken = await mintOptionalGuardianToken(env);
    const evaluation = await evaluateTierDrift(tier, env, checkedAt, guardianToken, options);

    return Response.json(evaluation.driftReport, {
      status: 200,
      headers: { 'Cache-Control': 'no-store' },
    });
  }

  const discordTier = DISCORD_APP_TIERS.find((item) => item.slug === slug);
  if (discordTier) {
    const checkedAt = new Date().toISOString();
    const evaluation = await evaluateDiscordTierDrift(discordTier, env, checkedAt, options);

    return Response.json(evaluation.driftReport, {
      status: 200,
      headers: { 'Cache-Control': 'no-store' },
    });
  }

  const oauthSpec = OAUTH_APP_SPECS.find((item) => item.slug === slug);
  if (oauthSpec) {
    const evaluation = await evaluateOAuthAppDrift(oauthSpec, env, options.fetcher);

    return Response.json(evaluation.driftReport, {
      status: 200,
      headers: { 'Cache-Control': 'no-store' },
    });
  }

  return Response.json({ error: `Unknown app tier '${slug}'.` }, { status: 404 });
}

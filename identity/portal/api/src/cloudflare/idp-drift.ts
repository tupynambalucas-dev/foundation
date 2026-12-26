import { OAUTH_APP_SPECS } from '@tupynambalucas-dev/identity-apps';
import {
  type AppLiveState,
  type IAppDriftDiffItem,
  type IAppDriftReport,
  type IAppLiveStatus,
  type IGitHubOAuthAppSpec,
} from '@tupynambalucas-dev/identity-core';
import type { PortalEnv } from '../types';

export interface LiveCloudflareIdpPayload {
  id?: string;
  name?: string;
  type?: string;
  config?: {
    client_id?: string;
    redirect_url?: string;
  };
}

export interface OAuthTierEvaluationResult {
  liveStatus: IAppLiveStatus;
  driftReport: IAppDriftReport;
}

function normalizeUrl(value: string | null | undefined): string {
  return (value || '').trim().replace(/\/+$/, '');
}

/**
 * Pure comparison of declared GitHub OAuth App SSOT spec against live Cloudflare Access IdP metadata.
 * Never reads, logs, or mutates client_secret.
 */
export function computeCloudflareIdpDriftDiffs(
  spec: IGitHubOAuthAppSpec,
  liveIdp: LiveCloudflareIdpPayload
): IAppDriftDiffItem[] {
  const diffs: IAppDriftDiffItem[] = [];

  if (spec.clientId) {
    const actualClientId = String(liveIdp.config?.client_id || '');
    if (actualClientId !== spec.clientId) {
      diffs.push({
        field: 'client_id',
        label: 'OAuth Client ID',
        expected: spec.clientId,
        actual: actualClientId || '(empty)',
        autoReconcilable: false,
        manualInstruction:
          'Update the GitHub OAuth Client ID in Cloudflare One > Settings > Authentication > Login methods.',
      });
    }
  }

  const expectedCallback = normalizeUrl(spec.callbackUrls[0]);
  const actualRedirect = normalizeUrl(liveIdp.config?.redirect_url);
  if (expectedCallback && actualRedirect && actualRedirect !== expectedCallback) {
    diffs.push({
      field: 'redirect_url',
      label: 'Callback / Redirect URL',
      expected: expectedCallback,
      actual: actualRedirect,
      autoReconcilable: false,
      manualInstruction:
        'Verify the Authorization callback URL in GitHub OAuth App settings matches the Cloudflare Access callback URL.',
    });
  }

  if (spec.cloudflareIdpName) {
    const actualName = String(liveIdp.name || '');
    if (actualName !== spec.cloudflareIdpName) {
      diffs.push({
        field: 'name',
        label: 'Cloudflare IdP Display Name',
        expected: spec.cloudflareIdpName,
        actual: actualName || '(empty)',
        autoReconcilable: false,
        manualInstruction:
          'Rename the Identity Provider in Cloudflare One > Settings > Authentication > Login methods (UI only, preserving client_secret).',
      });
    }
  }

  return diffs;
}

export async function evaluateOAuthAppDrift(
  spec: IGitHubOAuthAppSpec,
  env?: PortalEnv,
  fetcher: typeof fetch = fetch
): Promise<OAuthTierEvaluationResult> {
  const checkedAt = new Date().toISOString();
  const settingsUrl = 'https://github.com/organizations/tupynambalucas-dev/settings/applications';

  const token = env?.CLOUDFLARE_ACCESS_READ_TOKEN;
  const accountId = env?.CLOUDFLARE_ACCOUNT_ID;

  if (!spec.cloudflareIdpId || !token || !accountId) {
    const state: AppLiveState = spec.clientId ? 'synced' : 'unprovisioned';
    return {
      liveStatus: {
        slug: spec.slug,
        name: spec.name,
        liveName: spec.cloudflareIdpName ?? spec.name,
        liveSlug: spec.slug,
        state,
        provisioned: Boolean(spec.clientId),
        driftCount: 0,
        appId: spec.clientId ?? null,
        htmlUrl: settingsUrl,
        checkedAt,
      },
      driftReport: {
        slug: spec.slug,
        expectedName: spec.name,
        liveName: spec.cloudflareIdpName ?? spec.name,
        liveSlug: spec.slug,
        appId: spec.clientId ?? null,
        state,
        settingsUrl,
        diffs: [],
        checkedAt,
      },
    };
  }

  const endpoint = `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(accountId)}/access/identity_providers/${encodeURIComponent(spec.cloudflareIdpId)}`;
  const res = await fetcher(endpoint, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/json',
    },
  });

  if (!res.ok) {
    return {
      liveStatus: {
        slug: spec.slug,
        name: spec.name,
        liveName: null,
        liveSlug: spec.slug,
        state: 'drifted',
        provisioned: Boolean(spec.clientId),
        driftCount: 1,
        appId: spec.clientId ?? null,
        htmlUrl: settingsUrl,
        checkedAt,
      },
      driftReport: {
        slug: spec.slug,
        expectedName: spec.name,
        liveName: null,
        liveSlug: spec.slug,
        appId: spec.clientId ?? null,
        state: 'drifted',
        settingsUrl,
        diffs: [
          {
            field: 'cloudflare_idp_fetch',
            label: 'Cloudflare Access IdP Reachability',
            expected: 'HTTP 200',
            actual: `HTTP ${res.status}`,
            autoReconcilable: false,
            manualInstruction:
              'Verify CLOUDFLARE_ACCESS_READ_TOKEN has Access: Identity Providers Read permission and that the IdP UUID exists.',
          },
        ],
        checkedAt,
      },
    };
  }

  const body = (await res.json()) as { success?: boolean; result?: LiveCloudflareIdpPayload };
  const liveIdp = body.result ?? {};
  const diffs = computeCloudflareIdpDriftDiffs(spec, liveIdp);
  const state: AppLiveState = diffs.length > 0 ? 'drifted' : 'synced';

  return {
    liveStatus: {
      slug: spec.slug,
      name: spec.name,
      liveName: liveIdp.name ?? null,
      liveSlug: spec.slug,
      state,
      provisioned: true,
      driftCount: diffs.length,
      appId: liveIdp.config?.client_id ?? spec.clientId ?? null,
      htmlUrl: settingsUrl,
      checkedAt,
    },
    driftReport: {
      slug: spec.slug,
      expectedName: spec.name,
      liveName: liveIdp.name ?? null,
      liveSlug: spec.slug,
      appId: liveIdp.config?.client_id ?? spec.clientId ?? null,
      state,
      settingsUrl,
      diffs,
      checkedAt,
    },
  };
}

export async function evaluateAllOAuthApps(
  env?: PortalEnv,
  fetcher: typeof fetch = fetch
): Promise<OAuthTierEvaluationResult[]> {
  return Promise.all(OAUTH_APP_SPECS.map((spec) => evaluateOAuthAppDrift(spec, env, fetcher)));
}

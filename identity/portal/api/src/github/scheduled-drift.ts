import {
  DISCORD_APP_TIERS,
  GITHUB_APP_TIERS,
  GITHUB_MANIFESTS_BY_SLUG,
  type IGitHubAppTierSpec,
} from "@tupynambalucas-dev/identity-portal-core";
import {
  reconcileDiscordApplication,
  resolveDiscordBotToken,
} from "../discord/drift";
import { listInfisicalSecrets } from "../infisical/client";
import type { AppDriftPointerAlert, PortalEnv } from "../types";
import { evaluateAllTiers, type EvaluateDriftOptions } from "./drift";
import { GITHUB_API_VERSION, signGitHubAppJwt } from "./jwt";

const PORTAL_BASE_URL = "https://identity-portal.tupynambalucas.dev";

export interface ScheduledDriftSummary {
  checkedAt: string;
  totalApps: number;
  driftedApps: number;
  webhooksReconciled: string[];
  discordAppsReconciled: string[];
  alertsDispatched: string[];
}

async function resolveAppJwtForWebhookReconcile(
  tier: IGitHubAppTierSpec,
  env: PortalEnv,
  fetcher: typeof fetch,
  jwtSigner: (appId: string, privateKeyBase64: string) => Promise<string>,
): Promise<string | null> {
  let appId: string | null = null;
  let privateKeyBase64: string | null = null;

  if (
    env.INFISICAL_CLIENT_ID &&
    env.INFISICAL_CLIENT_SECRET &&
    env.INFISICAL_PROJECT_ID
  ) {
    try {
      const secrets = await listInfisicalSecrets(
        {
          apiUrl: env.INFISICAL_API_URL,
          clientId: env.INFISICAL_CLIENT_ID,
          clientSecret: env.INFISICAL_CLIENT_SECRET,
          projectId: env.INFISICAL_PROJECT_ID,
          environment: "prod",
          secretPath: tier.infisicalPath,
        },
        fetcher,
      );
      appId = secrets[`${tier.secretPrefix}_APP_ID`] || null;
      privateKeyBase64 =
        secrets[`${tier.secretPrefix}_APP_PRIVATE_KEY_BASE64`] ||
        secrets[`${tier.secretPrefix}_PRIVATE_KEY_BASE64`] ||
        null;
    } catch {
      // Fall through to env fallback
    }
  }

  if (tier.slug === "org-guardian") {
    appId = appId || env.GUARDIAN_APP_ID || null;
    privateKeyBase64 =
      privateKeyBase64 || env.GUARDIAN_APP_PRIVATE_KEY_BASE64 || null;
  }

  if (!appId || !privateKeyBase64) {
    return null;
  }

  return jwtSigner(appId, privateKeyBase64);
}

/**
 * Reconciles a drifted GitHub App webhook URL via PATCH /app/hook/config when auto-reconcilable.
 */
async function reconcileWebhookConfig(
  tier: IGitHubAppTierSpec,
  expectedWebhookUrl: string,
  env: PortalEnv,
  fetcher: typeof fetch,
  jwtSigner: (appId: string, privateKeyBase64: string) => Promise<string>,
): Promise<boolean> {
  try {
    const jwt = await resolveAppJwtForWebhookReconcile(
      tier,
      env,
      fetcher,
      jwtSigner,
    );
    if (!jwt) {
      return false;
    }

    const res = await fetcher("https://api.github.com/app/hook/config", {
      method: "PATCH",
      headers: {
        Accept: "application/vnd.github+json",
        Authorization: `Bearer ${jwt}`,
        "Content-Type": "application/json",
        "X-GitHub-Api-Version": GITHUB_API_VERSION,
        "User-Agent": "tupynambalucas-identity-portal/1.0",
      },
      body: JSON.stringify({
        url: expectedWebhookUrl,
        content_type: "json",
        insecure_ssl: "0",
      }),
    });

    return res.ok;
  } catch {
    return false;
  }
}

/**
 * Runs daily scheduled drift audit across all GitHub App tiers:
 * 1. Evaluates live metadata against Git SSOT manifests.
 * 2. Auto-reconciles drifted webhook URLs via PATCH /app/hook/config where possible.
 * 3. Dispatches Zero-Leakage pointer alerts via env.NOTIFICATIONS.dispatchAppChange()
 *    for any remaining manual-action drift fields.
 */
export async function runScheduledDriftAudit(
  env: PortalEnv,
  options: EvaluateDriftOptions = {},
): Promise<ScheduledDriftSummary> {
  const fetcher = options.fetcher ?? fetch;
  const jwtSigner = options.jwtSigner ?? signGitHubAppJwt;
  const { checkedAt, results } = await evaluateAllTiers(env, options);

  const webhooksReconciled: string[] = [];
  const discordAppsReconciled: string[] = [];
  const alertsDispatched: string[] = [];
  let driftedApps = 0;

  for (const item of results) {
    const report = item.driftReport;
    if (report.state !== "drifted" || report.diffs.length === 0) {
      continue;
    }

    const githubTier = GITHUB_APP_TIERS.find((t) => t.slug === report.slug);
    const discordTier = DISCORD_APP_TIERS.find((t) => t.slug === report.slug);
    let remainingDiffs = [...report.diffs];

    // Auto-reconcile GitHub App webhook_url if flagged as autoReconcilable
    const webhookDiff = remainingDiffs.find(
      (d) => d.field === "webhook_url" && d.autoReconcilable,
    );
    if (webhookDiff && githubTier) {
      const manifest = GITHUB_MANIFESTS_BY_SLUG[githubTier.slug] as
        { hook_attributes?: { url?: string } } | undefined;
      const expectedHookUrl =
        manifest?.hook_attributes?.url || webhookDiff.expected;
      if (expectedHookUrl) {
        const reconciled = await reconcileWebhookConfig(
          githubTier,
          expectedHookUrl,
          env,
          fetcher,
          jwtSigner,
        );
        if (reconciled) {
          webhooksReconciled.push(report.slug);
          remainingDiffs = remainingDiffs.filter(
            (d) => d.field !== "webhook_url",
          );
        }
      }
    }

    // Auto-reconcile Discord Application editable fields via PATCH /applications/@me
    if (discordTier) {
      const autoDiscordDiffs = remainingDiffs.filter((d) => d.autoReconcilable);
      if (autoDiscordDiffs.length > 0) {
        const botToken = await resolveDiscordBotToken(
          discordTier,
          env,
          fetcher,
        );
        if (botToken) {
          const patchResult = await reconcileDiscordApplication(
            discordTier,
            autoDiscordDiffs,
            botToken,
            fetcher,
          );
          if (patchResult.ok && patchResult.reconciledFields.length > 0) {
            discordAppsReconciled.push(report.slug);
            const reconciledSet = new Set(patchResult.reconciledFields);
            remainingDiffs = remainingDiffs.filter(
              (d) => !reconciledSet.has(d.field),
            );
          }
        }
      }
    }

    if (remainingDiffs.length === 0) {
      continue;
    }

    driftedApps += 1;

    if (env.NOTIFICATIONS) {
      const provider: AppDriftPointerAlert["provider"] = discordTier
        ? "discord"
        : "github";
      const isCritical = remainingDiffs.some(
        (d) => d.field === "permissions" || d.field === "bot_public",
      );
      const pointerAlert: AppDriftPointerAlert = {
        provider,
        appSlug: report.slug,
        appName: report.expectedName,
        driftCount: remainingDiffs.length,
        severity: isCritical ? "critical" : "warning",
        trigger: "scheduled-drift",
        portalDriftUrl: `${PORTAL_BASE_URL}/apps/${encodeURIComponent(report.slug)}/drift`,
        checkedAt,
      };

      const dispatchResult =
        await env.NOTIFICATIONS.dispatchAppChange(pointerAlert);
      if (dispatchResult.ok) {
        alertsDispatched.push(report.slug);
      }
    }
  }

  return {
    checkedAt,
    totalApps: results.length,
    driftedApps,
    webhooksReconciled,
    discordAppsReconciled,
    alertsDispatched,
  };
}

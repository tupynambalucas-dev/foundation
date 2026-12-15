import {
  DISCORD_APP_TIERS,
  type AppLiveState,
  type IAppDriftDiffItem,
  type IAppDriftReport,
  type IAppLiveStatus,
  type IDiscordAppTierSpec,
} from "@tupynambalucas-dev/identity-portal-core";
import { listInfisicalSecrets } from "../infisical/client";
import type { PortalEnv } from "../types";

export const DISCORD_API_BASE = "https://discord.com/api/v10";

const DISCORD_USER_AGENT =
  "DiscordBot (https://identity-portal.tupynambalucas.dev, 1.0)";

export interface DiscordInstallParams {
  scopes?: string[];
  permissions?: string;
}

export interface LiveDiscordApplicationPayload {
  id?: string;
  name?: string;
  description?: string | null;
  terms_of_service_url?: string | null;
  privacy_policy_url?: string | null;
  custom_install_url?: string | null;
  interactions_endpoint_url?: string | null;
  bot_public?: boolean;
  tags?: string[] | null;
  install_params?: DiscordInstallParams | null;
  integration_types_config?: Record<
    string,
    { oauth2_install_params?: DiscordInstallParams | null } | undefined
  > | null;
  verify_key?: string;
  flags?: number;
  team?: {
    id?: string;
    name?: string;
  } | null;
}

const DISCORD_FLAG_GATEWAY_GUILD_MEMBERS_LIMITED = 1 << 15;
const DISCORD_FLAG_GATEWAY_GUILD_MEMBERS = 1 << 14;

export interface DiscordTierEvaluationResult {
  liveStatus: IAppLiveStatus;
  driftReport: IAppDriftReport;
}

export interface EvaluateDiscordDriftOptions {
  fetcher?: typeof fetch;
}

export interface DiscordReconcileResult {
  ok: boolean;
  reconciledFields: string[];
  status?: number;
}

function normalizeText(value: string | null | undefined): string {
  return (value || "").replace(/\r\n/g, "\n").trim();
}

function normalizeUrl(value: string | null | undefined): string {
  return (value || "").trim().replace(/\/+$/, "");
}

function formatSortedList(
  values: readonly string[] | null | undefined,
): string {
  if (!values || values.length === 0) return "(none)";
  return [...new Set(values.map((v) => v.trim()).filter(Boolean))]
    .sort((a, b) => a.localeCompare(b))
    .join(", ");
}

function formatInstallParams(
  scopes: readonly string[] | undefined,
  permissions: string | undefined,
): string {
  const scopeStr = formatSortedList(scopes);
  const permStr = (permissions || "0").trim();
  return `scopes=[${scopeStr}] permissions=${permStr}`;
}

function extractLiveInstallParams(
  liveApp: LiveDiscordApplicationPayload,
): DiscordInstallParams | null {
  const guildConfig =
    liveApp.integration_types_config?.["0"]?.oauth2_install_params;
  if (guildConfig && (guildConfig.scopes?.length || guildConfig.permissions)) {
    return guildConfig;
  }
  return liveApp.install_params ?? null;
}

function buildDiscordSettingsUrl(appId: string | null): string | null {
  if (!appId) return null;
  return `https://discord.com/developers/applications/${encodeURIComponent(appId)}/information`;
}

/**
 * Pure comparison of declared Git SSOT Discord manifest against live GET /applications/@me metadata.
 * Separates auto-reconcilable fields (PATCH /applications/@me) from UI-only fields (Developer Portal).
 */
export function computeDiscordAppDriftDiffs(
  tier: IDiscordAppTierSpec,
  liveApp: LiveDiscordApplicationPayload,
): IAppDriftDiffItem[] {
  const diffs: IAppDriftDiffItem[] = [];

  // UI-only: Application Name (not editable via PATCH /applications/@me)
  const expectedName = tier.name.trim();
  const actualName = (liveApp.name || "").trim();
  if (expectedName && actualName !== expectedName) {
    diffs.push({
      field: "name",
      label: "Discord Application Name",
      expected: expectedName,
      actual: actualName || "(empty)",
      autoReconcilable: false,
      manualInstruction:
        'Open Discord Developer Portal -> General Information, update "Name" to match manifest.json, and save changes.',
    });
  }

  // Auto-reconcilable: Description (PATCH /applications/@me)
  const expectedDesc = normalizeText(tier.description);
  const actualDesc = normalizeText(liveApp.description);
  if (expectedDesc && actualDesc !== expectedDesc) {
    diffs.push({
      field: "description",
      label: "Application Description",
      expected: expectedDesc,
      actual: actualDesc || "(empty)",
      autoReconcilable: true,
      manualInstruction:
        "Auto-reconcilable via PATCH /applications/@me on push to main or daily scheduled drift audit.",
    });
  }

  // UI-only: Terms of Service URL
  const expectedTos = normalizeUrl(tier.termsOfServiceUrl);
  const actualTos = normalizeUrl(liveApp.terms_of_service_url);
  if (expectedTos && actualTos !== expectedTos) {
    diffs.push({
      field: "terms_of_service_url",
      label: "Terms of Service URL",
      expected: expectedTos,
      actual: actualTos || "(empty)",
      autoReconcilable: false,
      manualInstruction:
        'Open Discord Developer Portal -> General Information and set "Terms of Service URL" to the canonical portal URL.',
    });
  }

  // UI-only: Privacy Policy URL
  const expectedPrivacy = normalizeUrl(tier.privacyPolicyUrl);
  const actualPrivacy = normalizeUrl(liveApp.privacy_policy_url);
  if (expectedPrivacy && actualPrivacy !== expectedPrivacy) {
    diffs.push({
      field: "privacy_policy_url",
      label: "Privacy Policy URL",
      expected: expectedPrivacy,
      actual: actualPrivacy || "(empty)",
      autoReconcilable: false,
      manualInstruction:
        'Open Discord Developer Portal -> General Information and set "Privacy Policy URL" to the canonical portal URL.',
    });
  }

  // UI-only (Security Critical): Public Bot toggle
  if (
    typeof liveApp.bot_public === "boolean" &&
    liveApp.bot_public !== tier.publicBot
  ) {
    diffs.push({
      field: "bot_public",
      label: "Public Bot Setting",
      expected: String(tier.publicBot),
      actual: String(liveApp.bot_public),
      autoReconcilable: false,
      manualInstruction:
        'Open Discord Developer Portal -> Bot and toggle "Public Bot" OFF to prevent unauthorized external guild installations.',
    });
  }

  // Auto-reconcilable: Default Install Params & Guild Install context (PATCH /applications/@me)
  // Discord strictly forbids default install links on Private Bots (publicBot === false).
  const liveInstall = extractLiveInstallParams(liveApp);
  const hasLiveInstallLink = Boolean(
    liveInstall || normalizeUrl(liveApp.custom_install_url),
  );
  if (!tier.publicBot) {
    if (hasLiveInstallLink) {
      diffs.push({
        field: "install_params",
        label: "Default Install Link (Must Be None for Private Bot)",
        expected: "(none — private bot)",
        actual: liveInstall
          ? formatInstallParams(liveInstall.scopes, liveInstall.permissions)
          : String(liveApp.custom_install_url),
        autoReconcilable: true,
        manualInstruction:
          "Auto-reconcilable via PATCH /applications/@me (clears install_params/custom_install_url so Discord allows Public Bot: OFF).",
      });
    }
  } else {
    const expectedInstallStr = formatInstallParams(
      tier.oauthScopes,
      tier.permissionsBitfield,
    );
    const actualInstallStr = liveInstall
      ? formatInstallParams(liveInstall.scopes, liveInstall.permissions)
      : "(not configured)";
    if (expectedInstallStr !== actualInstallStr) {
      diffs.push({
        field: "install_params",
        label: "Default Install Params (Scopes & Permissions Bitfield)",
        expected: expectedInstallStr,
        actual: actualInstallStr,
        autoReconcilable: true,
        manualInstruction:
          "Auto-reconcilable via PATCH /applications/@me (install_params + integration_types_config). Note: increasing permissions on an already-installed guild still requires admin OAuth2 re-authorization.",
      });
    }
  }

  // Auto-reconcilable: Application Tags (PATCH /applications/@me)
  if (tier.tags && tier.tags.length > 0) {
    const expectedTags = formatSortedList(tier.tags);
    const actualTags = formatSortedList(liveApp.tags);
    if (expectedTags !== actualTags) {
      diffs.push({
        field: "tags",
        label: "Application Tags",
        expected: expectedTags,
        actual: actualTags,
        autoReconcilable: true,
        manualInstruction:
          "Auto-reconcilable via PATCH /applications/@me (tags).",
      });
    }
  }

  // Auto-reconcilable: Interactions Endpoint URL (when declared for Phase 6A)
  if (tier.interactionsEndpointUrl) {
    const expectedInteractions = normalizeUrl(tier.interactionsEndpointUrl);
    const actualInteractions = normalizeUrl(liveApp.interactions_endpoint_url);
    if (expectedInteractions !== actualInteractions) {
      diffs.push({
        field: "interactions_endpoint_url",
        label: "Interactions Endpoint URL",
        expected: expectedInteractions,
        actual: actualInteractions || "(empty)",
        autoReconcilable: true,
        manualInstruction:
          "Auto-reconcilable via PATCH /applications/@me once the target HTTPS endpoint validates Ed25519 PING handshakes.",
      });
    }
  }

  // UI-only: Discord Developer Team ownership
  if (tier.teamId) {
    const liveTeamId = liveApp.team?.id || "";
    if (liveTeamId !== tier.teamId) {
      diffs.push({
        field: "team_owner",
        label: "Discord Developer Team Ownership",
        expected: `team_id=${tier.teamId}`,
        actual: liveTeamId
          ? `team_id=${liveTeamId}${liveApp.team?.name ? ` (${liveApp.team.name})` : ""}`
          : "(personal account)",
        autoReconcilable: false,
        manualInstruction:
          'Open Discord Developer Portal -> General Information and transfer ownership to the canonical "tupynambalucas.dev" Developer Team.',
      });
    }
  }

  // UI-only: Server Members Intent (GUILD_MEMBERS) for gateway-mode bots (e.g. org-community)
  if (tier.hostingMode === "gateway") {
    const flags = liveApp.flags ?? 0;
    const hasGuildMembersIntent = Boolean(
      flags & DISCORD_FLAG_GATEWAY_GUILD_MEMBERS_LIMITED ||
      flags & DISCORD_FLAG_GATEWAY_GUILD_MEMBERS,
    );
    if (!hasGuildMembersIntent) {
      diffs.push({
        field: "guild_members_intent",
        label: "Server Members Intent (GUILD_MEMBERS)",
        expected: "enabled (ON)",
        actual: "disabled (OFF)",
        autoReconcilable: false,
        manualInstruction:
          'Open Discord Developer Portal -> Bot -> Privileged Gateway Intents, enable ONLY "Server Members Intent" (GUILD_MEMBERS), and save changes.',
      });
    }
  }

  return diffs;
}

/**
 * Builds the minimal PATCH /applications/@me request body for auto-reconcilable diffs.
 */
export function buildDiscordPatchPayload(
  tier: IDiscordAppTierSpec,
  diffs: readonly IAppDriftDiffItem[],
): Record<string, unknown> {
  const payload: Record<string, unknown> = {};
  const autoFields = new Set(
    diffs.filter((d) => d.autoReconcilable).map((d) => d.field),
  );

  if (autoFields.has("description")) {
    payload.description = normalizeText(tier.description).slice(0, 400);
  }

  if (autoFields.has("install_params")) {
    if (!tier.publicBot) {
      payload.install_params = null;
      payload.custom_install_url = null;
      payload.integration_types_config = {
        "0": {},
      };
    } else {
      const installParams = {
        scopes: [...tier.oauthScopes],
        permissions: tier.permissionsBitfield,
      };
      payload.install_params = installParams;
      payload.integration_types_config = {
        "0": {
          oauth2_install_params: installParams,
        },
      };
    }
  }

  if (autoFields.has("tags") && tier.tags && tier.tags.length > 0) {
    payload.tags = [...tier.tags];
  }

  if (
    autoFields.has("interactions_endpoint_url") &&
    tier.interactionsEndpointUrl
  ) {
    payload.interactions_endpoint_url = tier.interactionsEndpointUrl;
  }

  return payload;
}

/**
 * Applies auto-reconcilable Discord Application metadata changes via PATCH /applications/@me.
 */
export async function reconcileDiscordApplication(
  tier: IDiscordAppTierSpec,
  diffs: readonly IAppDriftDiffItem[],
  botToken: string,
  fetcher: typeof fetch = fetch,
): Promise<DiscordReconcileResult> {
  const payload = buildDiscordPatchPayload(tier, diffs);
  const reconciledFields = Object.keys(payload);
  if (reconciledFields.length === 0) {
    return { ok: true, reconciledFields: [] };
  }

  try {
    const res = await fetcher(`${DISCORD_API_BASE}/applications/@me`, {
      method: "PATCH",
      headers: {
        Authorization: `Bot ${botToken}`,
        "Content-Type": "application/json",
        "User-Agent": DISCORD_USER_AGENT,
      },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      return { ok: false, reconciledFields: [], status: res.status };
    }

    return {
      ok: true,
      reconciledFields: diffs
        .filter((d) => d.autoReconcilable)
        .map((d) => d.field),
      status: res.status,
    };
  } catch {
    return { ok: false, reconciledFields: [] };
  }
}

export async function resolveDiscordBotToken(
  tier: IDiscordAppTierSpec,
  env: PortalEnv | undefined,
  fetcher: typeof fetch = fetch,
): Promise<string | null> {
  const projectId =
    env?.INFISICAL_PLATFORM_PROJECT_ID || env?.INFISICAL_PROJECT_ID;

  if (env?.INFISICAL_CLIENT_ID && env?.INFISICAL_CLIENT_SECRET && projectId) {
    try {
      const secrets = await listInfisicalSecrets(
        {
          apiUrl: env.INFISICAL_API_URL,
          clientId: env.INFISICAL_CLIENT_ID,
          clientSecret: env.INFISICAL_CLIENT_SECRET,
          projectId,
          environment: "prod",
          secretPath: tier.infisicalPath,
        },
        fetcher,
      );
      const token =
        secrets[`${tier.secretPrefix}_DISCORD_BOT_TOKEN`] ||
        (tier.slug === "org-comms" ? secrets.DISCORD_BOT_TOKEN : null) ||
        null;
      if (token) return token;
    } catch {
      // Fall through to env fallback
    }
  }

  if (tier.slug === "org-comms" && env?.DISCORD_BOT_TOKEN) {
    return env.DISCORD_BOT_TOKEN;
  }
  if (tier.slug === "org-community" && env?.ORG_COMMUNITY_DISCORD_BOT_TOKEN) {
    return env.ORG_COMMUNITY_DISCORD_BOT_TOKEN;
  }
  if (tier.slug === "org-ops" && env?.ORG_OPS_DISCORD_BOT_TOKEN) {
    return env.ORG_OPS_DISCORD_BOT_TOKEN;
  }

  return null;
}

function buildUnprovisionedDiscordResult(
  tier: IDiscordAppTierSpec,
  checkedAt: string,
): DiscordTierEvaluationResult {
  const state: AppLiveState = "unprovisioned";
  return {
    liveStatus: {
      slug: tier.slug,
      name: tier.name,
      liveName: null,
      liveSlug: null,
      state,
      provisioned: false,
      driftCount: 0,
      appId: tier.applicationId || null,
      htmlUrl: buildDiscordSettingsUrl(tier.applicationId || null),
      checkedAt,
    },
    driftReport: {
      slug: tier.slug,
      expectedName: tier.name,
      liveName: null,
      liveSlug: null,
      appId: tier.applicationId || null,
      state,
      settingsUrl: buildDiscordSettingsUrl(tier.applicationId || null),
      diffs: [],
      checkedAt,
    },
  };
}

/**
 * Evaluates a single Discord Bot Application against its Git SSOT manifest via GET /applications/@me.
 */
export async function evaluateDiscordTierDrift(
  tier: IDiscordAppTierSpec,
  env: PortalEnv | undefined,
  checkedAt: string,
  options: EvaluateDiscordDriftOptions = {},
): Promise<DiscordTierEvaluationResult> {
  const fetcher = options.fetcher || fetch;
  const botToken = await resolveDiscordBotToken(tier, env, fetcher);
  if (!botToken) {
    return buildUnprovisionedDiscordResult(tier, checkedAt);
  }

  try {
    const res = await fetcher(`${DISCORD_API_BASE}/applications/@me`, {
      method: "GET",
      headers: {
        Authorization: `Bot ${botToken}`,
        Accept: "application/json",
        "User-Agent": DISCORD_USER_AGENT,
      },
    });

    if (res.status === 401 || res.status === 403 || res.status === 404) {
      return buildUnprovisionedDiscordResult(tier, checkedAt);
    }

    if (res.ok) {
      const liveApp = (await res.json()) as LiveDiscordApplicationPayload;
      const diffs = computeDiscordAppDriftDiffs(tier, liveApp);
      const state: AppLiveState = diffs.length > 0 ? "drifted" : "synced";
      const resolvedAppId = liveApp.id || tier.applicationId || null;
      const liveName = liveApp.name || null;
      const settingsUrl = buildDiscordSettingsUrl(resolvedAppId);

      return {
        liveStatus: {
          slug: tier.slug,
          name: tier.name,
          liveName,
          liveSlug: tier.slug,
          state,
          provisioned: true,
          driftCount: diffs.length,
          appId: resolvedAppId,
          htmlUrl: settingsUrl,
          checkedAt,
        },
        driftReport: {
          slug: tier.slug,
          expectedName: tier.name,
          liveName,
          liveSlug: tier.slug,
          appId: resolvedAppId,
          state,
          settingsUrl,
          diffs,
          checkedAt,
        },
      };
    }
  } catch {
    // Fall through to unprovisioned
  }

  return buildUnprovisionedDiscordResult(tier, checkedAt);
}

export async function evaluateAllDiscordTiers(
  env: PortalEnv | undefined,
  checkedAt: string,
  options: EvaluateDiscordDriftOptions = {},
): Promise<DiscordTierEvaluationResult[]> {
  return Promise.all(
    DISCORD_APP_TIERS.map((tier) =>
      evaluateDiscordTierDrift(tier, env, checkedAt, options),
    ),
  );
}

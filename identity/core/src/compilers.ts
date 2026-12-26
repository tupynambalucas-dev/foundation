import type {
  AppTier,
  IAppRecord,
  IDiscordAppTierSpec,
  IGitHubAppTierSpec,
  IGitHubOAuthAppSpec,
  IMetaAppTierSpec,
  ProviderType,
} from './schemas/app.schema';
import type {
  DiscordAppDefinition,
  DiscordManifestPayload,
  GCloudAppDefinition,
  GitHubAppDefinition,
  GitHubManifestPayload,
  GitHubOAuthAppDefinition,
  GitHubOAuthManifestPayload,
  MetaAppDefinition,
  MetaManifestPayload,
  UnifiedAppDefinition,
} from './schemas/manifest.schema';

const AUTHORIZED_HUMAN_USER_IDS_CONST = [53620332] as const;
const DEPENDABOT_USER_ID = 49699333;
const DEPENDABOT_LOGIN = 'dependabot[bot]';

function slugToSecretPrefix(slug: string): string {
  return slug
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

function inferTierFromDescription(description: string): AppTier {
  const match = description.match(/Tier[- ]?([123])/i);
  if (match?.[1] === '1') return 'Tier 1';
  if (match?.[1] === '3') return 'Tier 3';
  return 'Tier 2';
}

/**
 * Compiles a typed GitHub App definition into the clean official GitHub App Manifest Flow JSON.
 * Strips internal-only fields (such as `authentication`, `portal`, `scope`) so zero internal
 * metadata leaks into the GitHub Manifest payload.
 */
export function compileGitHubAppManifest(
  app: GitHubAppDefinition,
  descriptionMd?: string
): Readonly<Record<string, unknown>> {
  const { authentication: _auth, ...ghRest } = app.config;
  const manifest: Record<string, unknown> = {
    ...ghRest,
    description: (descriptionMd && descriptionMd.trim()) || app.summary,
  };
  return manifest;
}

/**
 * Compiles a typed Discord Application definition into the official PATCH /api/v10/applications/@me payload.
 */
export function compileDiscordApplicationPayload(
  app: DiscordAppDefinition
): Readonly<Record<string, unknown>> {
  const dc = app.config;
  return {
    description: dc.description || app.summary,
    tags: dc.tags || [],
    ...(dc.interactions_endpoint_url
      ? { interactions_endpoint_url: dc.interactions_endpoint_url }
      : {}),
    ...(dc.custom_install_url ? { custom_install_url: dc.custom_install_url } : {}),
    terms_of_service_url: dc.branding.terms_of_service_url,
    privacy_policy_url: dc.branding.privacy_policy_url,
  };
}

/**
 * Compiles any typed multi-provider app definition into its clean provider-native JSON specification
 * served on the Cloudflare Access-protected endpoint GET /api/admin/apps/<provider>/<slug>/manifest.json.
 */
export function compileProviderManifest(
  app: UnifiedAppDefinition,
  descriptionMd?: string
): Readonly<Record<string, unknown>> {
  switch (app.provider) {
    case 'github':
      return compileGitHubAppManifest(app, descriptionMd);
    case 'discord':
      return {
        app_name: app.config.app_name,
        application_id: app.config.application_id,
        team_id: app.config.team_id,
        permissions_bitfield: app.config.permissions_bitfield,
        oauth_scopes: app.config.oauth_scopes,
        public_bot: app.config.public_bot,
        hosting_mode: app.config.hosting_mode,
        patch_payload: compileDiscordApplicationPayload(app),
      };
    case 'github-oauth':
      return {
        app_name: app.config.app_name,
        client_id: app.config.client_id,
        homepage_url: app.config.homepage_url,
        callback_urls: app.config.callback_urls,
        device_flow_enabled: app.config.device_flow_enabled,
        expiring_tokens_enabled: app.config.expiring_tokens_enabled,
        scopes: app.config.scopes,
        branding: app.config.branding,
      };
    case 'gcloud':
      return {
        app_name: app.config.app_name,
        client_type: app.config.client_type,
        project_id: app.config.project_id,
        support_email: app.config.support_email,
        enabled_apis: app.config.enabled_apis || [],
        identities: app.config.identities || {},
        branding: app.config.branding,
        scopes: app.config.scopes,
      };
    case 'meta':
      return {
        app_name: app.config.app_name,
        app_id: app.config.app_id,
        graph_api_version: app.config.graph_api_version,
        webhook_callback_url: app.config.webhook_callback_url,
        products: app.config.products,
        permissions: app.config.permissions,
        forbidden_permissions: app.config.forbidden_permissions || [],
        branding: app.config.branding,
      };
  }
}

export interface BuiltIdentityCatalog {
  readonly ALL_APPS: readonly UnifiedAppDefinition[];
  readonly GITHUB_APPS: readonly GitHubAppDefinition[];
  readonly GITHUB_OAUTH_APPS: readonly GitHubOAuthAppDefinition[];
  readonly GCLOUD_APPS: readonly GCloudAppDefinition[];
  readonly DISCORD_APPS: readonly DiscordAppDefinition[];
  readonly META_APPS: readonly MetaAppDefinition[];
  readonly GITHUB_APP_TIERS: readonly IGitHubAppTierSpec[];
  readonly GITHUB_MANIFESTS_BY_SLUG: Readonly<Record<string, Readonly<Record<string, unknown>>>>;
  readonly OAUTH_APP_SPECS: readonly IGitHubOAuthAppSpec[];
  readonly DISCORD_APP_TIERS: readonly IDiscordAppTierSpec[];
  readonly DISCORD_MANIFESTS_BY_SLUG: Readonly<Record<string, Readonly<Record<string, unknown>>>>;
  readonly META_APP_TIERS: readonly IMetaAppTierSpec[];
  readonly META_MANIFESTS_BY_SLUG: Readonly<Record<string, Readonly<Record<string, unknown>>>>;
  readonly PORTAL_APPS_CATALOG: readonly IAppRecord[];
  readonly AUTHORIZED_HUMAN_USER_IDS: readonly number[];
  readonly AUTHORIZED_BOT_USER_IDS: readonly number[];
  readonly AUTHORIZED_BOT_LOGINS: readonly string[];
  readonly GUARDIAN_BOT_USER_IDS: readonly number[];
  readonly GUARDIAN_BOT_LOGINS: readonly string[];
}

export function buildIdentityCatalog(
  apps: readonly UnifiedAppDefinition[],
  descriptionsBySlug: Readonly<Record<string, string>>
): BuiltIdentityCatalog {
  const sorted = [...apps].sort((a, b) => {
    const orderA = a.portal.order ?? 999;
    const orderB = b.portal.order ?? 999;
    if (orderA !== orderB) return orderA - orderB;
    return a.slug.localeCompare(b.slug);
  });

  const githubApps: GitHubAppDefinition[] = [];
  const githubOAuthApps: GitHubOAuthAppDefinition[] = [];
  const gcloudApps: GCloudAppDefinition[] = [];
  const discordApps: DiscordAppDefinition[] = [];
  const metaApps: MetaAppDefinition[] = [];

  const githubAppTiers: IGitHubAppTierSpec[] = [];
  const githubManifestsBySlug: Record<string, Readonly<Record<string, unknown>>> = {};
  const oauthAppSpecs: IGitHubOAuthAppSpec[] = [];
  const discordAppTiers: IDiscordAppTierSpec[] = [];
  const discordManifestsBySlug: Record<string, Readonly<Record<string, unknown>>> = {};
  const metaAppTiers: IMetaAppTierSpec[] = [];
  const metaManifestsBySlug: Record<string, Readonly<Record<string, unknown>>> = {};
  const portalAppsCatalog: IAppRecord[] = [];

  for (const app of sorted) {
    const cleanDescription = (descriptionsBySlug[app.slug] || '').trim();
    const portal = app.portal;
    const landingUrl = portal.landingUrl || `/apps/${app.slug}`;
    const summary = portal.summary || app.summary;

    if (app.provider === 'github') {
      githubApps.push(app);
      const gh: GitHubManifestPayload = app.config;
      const scopes = Object.entries(gh.default_permissions)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([perm, level]) => `${perm}:${level}`);
      const events = gh.default_events || [];
      const secretPrefix = portal.secretPrefix || slugToSecretPrefix(app.slug);
      const infisicalPath = portal.infisicalPath || `/apps/${app.slug}`;
      const tier: AppTier = portal.tier || inferTierFromDescription(cleanDescription || summary);

      const compiledManifest = compileGitHubAppManifest(app, cleanDescription);
      githubManifestsBySlug[app.slug] = compiledManifest;

      const githubTier: IGitHubAppTierSpec = {
        slug: app.slug,
        name: gh.name,
        secretPrefix,
        infisicalPath,
        authentication: gh.authentication,
        ...(portal.botUserId !== undefined ? { botUserId: portal.botUserId } : {}),
        ...(portal.canOpenAutomatedPrs !== undefined
          ? { canOpenAutomatedPrs: portal.canOpenAutomatedPrs }
          : {}),
        ...(portal.isPrApprover !== undefined ? { isPrApprover: portal.isPrApprover } : {}),
      };
      githubAppTiers.push(githubTier);

      portalAppsCatalog.push({
        id: app.slug,
        slug: app.slug,
        name: portal.displayName || gh.name,
        provider: portal.displayProvider || 'github',
        tier,
        description: summary,
        ...(portal.fallbackAppId ? { appId: portal.fallbackAppId } : {}),
        ...(portal.clientId ? { clientId: portal.clientId } : {}),
        status: 'Active in Production',
        scopes,
        events,
        homepageUrl: gh.url,
        landingUrl,
        docsPath: `identity/apps/github/${app.slug}/README.md`,
        infisicalPath,
        provisioningMode:
          gh.authentication === 'workload-federation' ? 'manual-ui' : 'manifest-flow',
        auditMode: 'github-installations',
        authentication: gh.authentication,
        ...(portal.page ? { page: portal.page } : {}),
      });
    } else if (app.provider === 'github-oauth') {
      githubOAuthApps.push(app);
      const oauth: GitHubOAuthManifestPayload = app.config;
      const infisicalPath = portal.infisicalPath || `/apps/${app.slug}`;
      oauthAppSpecs.push({
        slug: app.slug,
        name: oauth.app_name,
        ...(oauth.client_id ? { clientId: oauth.client_id } : {}),
        homepageUrl: oauth.homepage_url,
        callbackUrls: oauth.callback_urls,
        scopes: oauth.scopes,
        deviceFlowEnabled: oauth.device_flow_enabled,
        expiringTokensEnabled: oauth.expiring_tokens_enabled,
        ...(oauth.cloudflare_idp_id ? { cloudflareIdpId: oauth.cloudflare_idp_id } : {}),
        ...(oauth.cloudflare_idp_name ? { cloudflareIdpName: oauth.cloudflare_idp_name } : {}),
      });
      portalAppsCatalog.push({
        id: app.slug,
        slug: app.slug,
        name: portal.displayName || oauth.app_name,
        provider: portal.displayProvider || 'github-oauth',
        tier: portal.tier || 'OAuth App',
        description: summary,
        ...(oauth.client_id || portal.clientId
          ? { clientId: oauth.client_id || portal.clientId }
          : {}),
        status: 'Active in Production',
        scopes: oauth.scopes,
        homepageUrl: oauth.homepage_url,
        landingUrl,
        docsPath: `identity/apps/github-oauth/${app.slug}/README.md`,
        infisicalPath,
        provisioningMode: 'manual-ui',
        auditMode: oauth.cloudflare_idp_id ? 'cloudflare-access-idp' : 'declarative-only',
        callbackUrls: oauth.callback_urls,
        ...(oauth.cloudflare_idp_id ? { cloudflareIdpId: oauth.cloudflare_idp_id } : {}),
        ...(portal.page ? { page: portal.page } : {}),
      });
    } else if (app.provider === 'gcloud') {
      gcloudApps.push(app);
      const gc = app.config;
      const defaultProvider: ProviderType =
        gc.client_type === 'service-account' || gc.client_type === 'hybrid'
          ? 'workspace'
          : 'gcloud';
      const defaultTier: AppTier =
        gc.client_type === 'desktop'
          ? 'Desktop App'
          : gc.client_type === 'service-account'
            ? 'Service Account'
            : 'OAuth App';
      const resolvedClientId =
        portal.clientId ||
        gc.identities?.oauth_web?.client_id ||
        gc.identities?.oauth_desktop?.client_id;
      portalAppsCatalog.push({
        id: app.slug,
        slug: app.slug,
        name: portal.displayName || gc.app_name,
        provider: portal.displayProvider || defaultProvider,
        tier: portal.tier || defaultTier,
        description: summary,
        ...(resolvedClientId ? { clientId: resolvedClientId } : {}),
        status: 'Active in Production',
        scopes: gc.scopes.map((s) => s.scope),
        homepageUrl: gc.branding.homepage_url,
        landingUrl,
        docsPath: `identity/apps/gcloud/${app.slug}/README.md`,
        ...(portal.infisicalPath ? { infisicalPath: portal.infisicalPath } : {}),
        provisioningMode: gc.client_type === 'service-account' ? 'cli-assisted' : 'manual-ui',
        auditMode: 'declarative-only',
        ...(portal.page ? { page: portal.page } : {}),
      });
    } else if (app.provider === 'discord') {
      discordApps.push(app);
      const dc: DiscordManifestPayload = app.config;
      const secretPrefix = portal.secretPrefix || slugToSecretPrefix(app.slug);
      const infisicalPath = portal.infisicalPath || '/communications/discord';
      const resolvedDescription = dc.description || summary;
      discordManifestsBySlug[app.slug] = dc as unknown as Readonly<Record<string, unknown>>;
      discordAppTiers.push({
        slug: app.slug,
        name: dc.app_name,
        ...(dc.application_id ? { applicationId: dc.application_id } : {}),
        ...(dc.team_id ? { teamId: dc.team_id } : {}),
        secretPrefix,
        infisicalPath,
        permissionsBitfield: dc.permissions_bitfield,
        oauthScopes: dc.oauth_scopes,
        publicBot: dc.public_bot,
        hostingMode: dc.hosting_mode,
        description: resolvedDescription,
        ...(dc.tags ? { tags: dc.tags } : {}),
        ...(dc.interactions_endpoint_url
          ? { interactionsEndpointUrl: dc.interactions_endpoint_url }
          : {}),
        ...(dc.custom_install_url ? { customInstallUrl: dc.custom_install_url } : {}),
        termsOfServiceUrl: dc.branding.terms_of_service_url,
        privacyPolicyUrl: dc.branding.privacy_policy_url,
        homepageUrl: dc.branding.homepage_url,
      });
      portalAppsCatalog.push({
        id: app.slug,
        slug: app.slug,
        name: portal.displayName || dc.app_name,
        provider: portal.displayProvider || 'discord',
        tier: portal.tier || 'Bot Application',
        description: summary,
        ...(dc.application_id ? { appId: dc.application_id } : {}),
        status: 'Active in Production',
        scopes: dc.permissions,
        homepageUrl: dc.branding.homepage_url,
        landingUrl,
        docsPath: `identity/apps/discord/${app.slug}/README.md`,
        infisicalPath,
        provisioningMode: 'manual-ui',
        auditMode: 'discord-api',
        ...(portal.page ? { page: portal.page } : {}),
      });
    } else if (app.provider === 'meta') {
      metaApps.push(app);
      const mt: MetaManifestPayload = app.config;
      const secretPrefix = portal.secretPrefix || slugToSecretPrefix(app.slug);
      const infisicalPath = portal.infisicalPath || '/communications/meta';
      metaManifestsBySlug[app.slug] = mt as unknown as Readonly<Record<string, unknown>>;
      metaAppTiers.push({
        slug: app.slug,
        name: mt.app_name,
        ...(mt.app_id ? { appId: mt.app_id } : {}),
        secretPrefix,
        infisicalPath,
        graphApiVersion: mt.graph_api_version,
        webhookCallbackUrl: mt.webhook_callback_url,
        permissions: mt.permissions,
        termsOfServiceUrl: mt.branding.terms_of_service_url,
        privacyPolicyUrl: mt.branding.privacy_policy_url,
        dataDeletionUrl: mt.branding.data_deletion_url,
        homepageUrl: mt.branding.homepage_url,
      });
      portalAppsCatalog.push({
        id: app.slug,
        slug: app.slug,
        name: portal.displayName || mt.app_name,
        provider: portal.displayProvider || 'meta',
        tier: portal.tier || 'Meta Business App',
        description: summary,
        ...(mt.app_id ? { appId: mt.app_id } : {}),
        status: 'Active in Production',
        scopes: mt.permissions,
        homepageUrl: mt.branding.homepage_url,
        landingUrl,
        docsPath: `identity/apps/meta/${app.slug}/README.md`,
        infisicalPath,
        provisioningMode: 'manual-ui',
        auditMode: 'declarative-only',
        ...(portal.page ? { page: portal.page } : {}),
      });
    }
  }

  const automatedPrTiers = githubAppTiers.filter((t) => t.canOpenAutomatedPrs);
  const prApproverTiers = githubAppTiers.filter((t) => t.isPrApprover);

  const authorizedBotUserIds: number[] = [
    DEPENDABOT_USER_ID,
    ...automatedPrTiers.flatMap((t) => (t.botUserId !== undefined ? [t.botUserId] : [])),
  ];
  const authorizedBotLogins: string[] = [
    DEPENDABOT_LOGIN,
    ...automatedPrTiers.map((t) => `${t.name}[bot]`),
  ];
  const guardianBotUserIds: number[] = prApproverTiers.flatMap((t) =>
    t.botUserId !== undefined ? [t.botUserId] : []
  );
  const guardianBotLogins: string[] = prApproverTiers.flatMap((t) => [`${t.name}[bot]`, t.name]);

  return {
    ALL_APPS: sorted,
    GITHUB_APPS: githubApps,
    GITHUB_OAUTH_APPS: githubOAuthApps,
    GCLOUD_APPS: gcloudApps,
    DISCORD_APPS: discordApps,
    META_APPS: metaApps,
    GITHUB_APP_TIERS: githubAppTiers,
    GITHUB_MANIFESTS_BY_SLUG: githubManifestsBySlug,
    OAUTH_APP_SPECS: oauthAppSpecs,
    DISCORD_APP_TIERS: discordAppTiers,
    DISCORD_MANIFESTS_BY_SLUG: discordManifestsBySlug,
    META_APP_TIERS: metaAppTiers,
    META_MANIFESTS_BY_SLUG: metaManifestsBySlug,
    PORTAL_APPS_CATALOG: portalAppsCatalog,
    AUTHORIZED_HUMAN_USER_IDS: AUTHORIZED_HUMAN_USER_IDS_CONST,
    AUTHORIZED_BOT_USER_IDS: authorizedBotUserIds,
    AUTHORIZED_BOT_LOGINS: authorizedBotLogins,
    GUARDIAN_BOT_USER_IDS: guardianBotUserIds,
    GUARDIAN_BOT_LOGINS: guardianBotLogins,
  };
}

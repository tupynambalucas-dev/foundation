import {
  buildIdentityCatalog,
  compileProviderManifest,
  type UnifiedAppDefinition,
} from '@tupynambalucas-dev/identity-core';
import { APP_DESCRIPTIONS_BY_SLUG } from './descriptions.generated';

import githubOrgManager from '../github/org-manager/app.config';
import githubOrgAutomation from '../github/org-automation/app.config';
import githubOrgGuardian from '../github/org-guardian/app.config';
import githubOrgDirectory from '../github/org-directory/app.config';
import githubOrgProvisioner from '../github/org-provisioner/app.config';
import githubDeveloperTools from '../github/developer-tools/app.config';
import githubOAuthCloudflareAccess from '../github-oauth/cloudflare-access/app.config';
import gcloudOrgSso from '../gcloud/org-sso/app.config';
import gcloudOrgWorkspace from '../gcloud/org-workspace/app.config';
import discordOrgComms from '../discord/org-comms/app.config';
import discordOrgCommunity from '../discord/org-community/app.config';
import discordOrgOps from '../discord/org-ops/app.config';
import metaOrgMeta from '../meta/org-meta/app.config';

const RAW_APP_DEFINITIONS: readonly UnifiedAppDefinition[] = [
  githubOrgManager,
  githubOrgAutomation,
  githubOrgGuardian,
  githubOrgDirectory,
  githubOrgProvisioner,
  githubDeveloperTools,
  githubOAuthCloudflareAccess,
  gcloudOrgSso,
  gcloudOrgWorkspace,
  discordOrgComms,
  discordOrgCommunity,
  discordOrgOps,
  metaOrgMeta,
];

const catalog = buildIdentityCatalog(RAW_APP_DEFINITIONS, APP_DESCRIPTIONS_BY_SLUG);

export const ALL_APPS = catalog.ALL_APPS;
export const GITHUB_APPS = catalog.GITHUB_APPS;
export const GITHUB_OAUTH_APPS = catalog.GITHUB_OAUTH_APPS;
export const GCLOUD_APPS = catalog.GCLOUD_APPS;
export const DISCORD_APPS = catalog.DISCORD_APPS;
export const META_APPS = catalog.META_APPS;

export const GITHUB_APP_TIERS = catalog.GITHUB_APP_TIERS;
export const GITHUB_MANIFESTS_BY_SLUG = catalog.GITHUB_MANIFESTS_BY_SLUG;
export const OAUTH_APP_SPECS = catalog.OAUTH_APP_SPECS;
export const DISCORD_APP_TIERS = catalog.DISCORD_APP_TIERS;
export const DISCORD_MANIFESTS_BY_SLUG = catalog.DISCORD_MANIFESTS_BY_SLUG;
export const META_APP_TIERS = catalog.META_APP_TIERS;
export const META_MANIFESTS_BY_SLUG = catalog.META_MANIFESTS_BY_SLUG;
export const PORTAL_APPS_CATALOG = catalog.PORTAL_APPS_CATALOG;

export const AUTHORIZED_HUMAN_USER_IDS = catalog.AUTHORIZED_HUMAN_USER_IDS;
export const AUTHORIZED_BOT_USER_IDS = catalog.AUTHORIZED_BOT_USER_IDS;
export const AUTHORIZED_BOT_LOGINS = catalog.AUTHORIZED_BOT_LOGINS;
export const GUARDIAN_BOT_USER_IDS = catalog.GUARDIAN_BOT_USER_IDS;
export const GUARDIAN_BOT_LOGINS = catalog.GUARDIAN_BOT_LOGINS;

export { APP_DESCRIPTIONS_BY_SLUG };

/**
 * Resolves and compiles a clean provider-native JSON specification for the given provider and slug.
 */
export function getCompiledProviderManifest(
  provider: string,
  slug: string
): Readonly<Record<string, unknown>> | null {
  const app = ALL_APPS.find((item) => item.provider === provider && item.slug === slug);
  if (!app) {
    return null;
  }
  return compileProviderManifest(app, APP_DESCRIPTIONS_BY_SLUG[app.slug]);
}

import { z } from 'zod';
import {
  AppPageSpecSchema,
  AppTierSchema,
  GitHubAuthenticationStrategySchema,
  ProviderTypeSchema,
} from './app.schema';

export const FORBIDDEN_GITHUB_PERMISSIONS = new Set(['team_discussions']);
export const FORBIDDEN_GITHUB_EVENTS = new Set(['installation', 'installation_repositories']);

export const AppScopeNamespaceSchema = z.enum(['org', 'saas', 'client', 'oss', 'dev']);
export type AppScopeNamespace = z.infer<typeof AppScopeNamespaceSchema>;

export const PortalMetadataSchema = z.object({
  order: z.number().int().nonnegative().optional(),
  tier: AppTierSchema.optional(),
  displayProvider: ProviderTypeSchema.optional(),
  displayName: z.string().min(1).optional(),
  summary: z.string().min(1).optional(),
  secretPrefix: z.string().min(1).optional(),
  infisicalPath: z.string().startsWith('/').optional(),
  fallbackAppId: z.string().min(1).optional(),
  clientId: z.string().min(1).optional(),
  landingUrl: z.string().startsWith('/').optional(),
  botUserId: z.number().int().positive().optional(),
  canOpenAutomatedPrs: z.boolean().optional(),
  isPrApprover: z.boolean().optional(),
  page: AppPageSpecSchema.optional(),
});
export type IPortalAppMetadata = z.infer<typeof PortalMetadataSchema>;

export const GitHubManifestPayloadSchema = z
  .object({
    name: z
      .string()
      .min(1)
      .max(34, 'GitHub App name must be at most 34 characters.')
      .refine((val) => !val.endsWith('-bot'), 'GitHub App name must not end with -bot.'),
    url: z.url(),
    hook_attributes: z
      .object({
        url: z.url(),
        active: z.boolean(),
      })
      .optional(),
    redirect_url: z.url().optional(),
    callback_urls: z.array(z.url()).optional(),
    public: z.boolean().optional(),
    authentication: GitHubAuthenticationStrategySchema.default('private-key'),
    default_permissions: z
      .record(z.string(), z.string())
      .refine(
        (perms) => !Object.keys(perms).some((p) => FORBIDDEN_GITHUB_PERMISSIONS.has(p)),
        'Manifest declares forbidden/sunset permission (team_discussions).'
      ),
    default_events: z
      .array(z.string())
      .refine(
        (events) => !events.some((e) => FORBIDDEN_GITHUB_EVENTS.has(e)),
        'Manifest declares built-in event rejected by GitHub Manifest Flow (installation/installation_repositories).'
      )
      .optional(),
    description: z.string().optional(),
  })
  .loose();
export type GitHubManifestPayload = z.infer<typeof GitHubManifestPayloadSchema>;

export const GCloudScopeEntrySchema = z.object({
  scope: z.string().min(1),
  description: z.string().min(1),
  required: z.boolean(),
});

export const GCloudManifestPayloadSchema = z.object({
  app_name: z.string().min(1),
  client_type: z.enum(['desktop', 'service-account', 'hybrid', 'web']),
  project_id: z.string().min(6).max(30),
  support_email: z.email(),
  enabled_apis: z.array(z.string().min(1)).optional(),
  identities: z
    .object({
      oauth_desktop: z
        .object({
          name: z.string().min(1),
          client_id: z.string().min(1).optional(),
          redirect_uris: z.array(z.string().min(1)),
        })
        .optional(),
      oauth_web: z
        .object({
          name: z.string().min(1),
          client_id: z.string().min(1).optional(),
          audience: z.enum(['internal', 'external']).default('internal'),
          javascript_origins: z.array(z.url()).optional(),
          redirect_uris: z.array(z.url()).min(1),
          consumers: z.array(z.string().min(1)).optional(),
        })
        .optional(),
      service_account: z
        .object({
          account_id: z.string().min(1),
          email: z.email(),
          consumers: z.array(z.string().min(1)).optional(),
        })
        .optional(),
    })
    .optional(),
  branding: z.object({
    homepage_url: z.url(),
    privacy_policy_url: z.url(),
    terms_of_service_url: z.url(),
    authorized_domains: z.array(z.string().min(1)).min(1),
  }),
  scopes: z.array(GCloudScopeEntrySchema).min(1),
});
export type GCloudManifestPayload = z.infer<typeof GCloudManifestPayloadSchema>;

export const GitHubAppManifestFileSchema = z.object({
  provider: z.literal('github'),
  scope: AppScopeNamespaceSchema,
  github: GitHubManifestPayloadSchema,
  portal: PortalMetadataSchema.default({}),
});

export const GCloudAppManifestFileSchema = z.object({
  provider: z.literal('gcloud'),
  scope: AppScopeNamespaceSchema,
  gcloud: GCloudManifestPayloadSchema,
  portal: PortalMetadataSchema.default({}),
});

export const DiscordManifestPayloadSchema = z.object({
  app_name: z
    .string()
    .min(2, 'Discord Application name must be at least 2 characters.')
    .max(32, 'Discord Application name must be at most 32 characters.'),
  application_id: z.string().min(1).optional(),
  team_id: z.string().regex(/^\d+$/).optional(),
  description: z.string().min(1).max(400).optional(),
  permissions_bitfield: z.string().regex(/^\d+$/, 'permissions_bitfield must be a numeric string'),
  permissions: z.array(z.string().min(1)).min(1),
  oauth_scopes: z.array(z.string().min(1)).min(1).default(['bot', 'applications.commands']),
  public_bot: z.boolean().default(false),
  tags: z.array(z.string().min(1).max(20)).max(5).optional(),
  hosting_mode: z.enum(['rest-control-plane', 'http-interactions', 'gateway']),
  interactions_endpoint_url: z.url().optional(),
  custom_install_url: z.url().optional(),
  consumers: z.array(z.string().min(1)).optional(),
  branding: z.object({
    homepage_url: z.url(),
    privacy_policy_url: z.url(),
    terms_of_service_url: z.url(),
  }),
});
export type DiscordManifestPayload = z.infer<typeof DiscordManifestPayloadSchema>;

export const DiscordAppManifestFileSchema = z.object({
  provider: z.literal('discord'),
  scope: AppScopeNamespaceSchema,
  discord: DiscordManifestPayloadSchema,
  portal: PortalMetadataSchema.default({}),
});

export const MetaManifestPayloadSchema = z.object({
  app_name: z.string().min(2).max(64),
  app_id: z.string().regex(/^\d+$/).optional(),
  graph_api_version: z.string().min(2).default('v21.0'),
  webhook_callback_url: z.url(),
  products: z.array(z.enum(['whatsapp', 'instagram'])).min(1),
  permissions: z.array(z.string().min(1)).min(1),
  forbidden_permissions: z.array(z.string().min(1)).optional(),
  consumers: z.array(z.string().min(1)).optional(),
  branding: z.object({
    homepage_url: z.url(),
    privacy_policy_url: z.url(),
    terms_of_service_url: z.url(),
    data_deletion_url: z.url(),
  }),
});
export type MetaManifestPayload = z.infer<typeof MetaManifestPayloadSchema>;

export const MetaAppManifestFileSchema = z.object({
  provider: z.literal('meta'),
  scope: AppScopeNamespaceSchema,
  meta: MetaManifestPayloadSchema,
  portal: PortalMetadataSchema.default({}),
});

export const GitHubOAuthManifestPayloadSchema = z.object({
  app_name: z.string().min(2).max(64),
  client_id: z.string().min(1).optional(),
  homepage_url: z.url(),
  callback_urls: z.array(z.url()).min(1).max(10),
  device_flow_enabled: z.boolean().default(false),
  expiring_tokens_enabled: z.boolean().default(true),
  scopes: z.array(z.string().min(1)).min(1),
  consumers: z.array(z.string().min(1)).optional(),
  cloudflare_idp_id: z.string().min(1).optional(),
  cloudflare_idp_name: z.string().min(1).optional(),
  branding: z.object({
    homepage_url: z.url(),
    privacy_policy_url: z.url(),
    terms_of_service_url: z.url(),
  }),
});
export type GitHubOAuthManifestPayload = z.infer<typeof GitHubOAuthManifestPayloadSchema>;

export const GitHubOAuthAppManifestFileSchema = z.object({
  provider: z.literal('github-oauth'),
  scope: AppScopeNamespaceSchema,
  github_oauth: GitHubOAuthManifestPayloadSchema,
  portal: PortalMetadataSchema.default({}),
});

export const UnifiedAppManifestSchema = z.discriminatedUnion('provider', [
  GitHubAppManifestFileSchema,
  GitHubOAuthAppManifestFileSchema,
  GCloudAppManifestFileSchema,
  DiscordAppManifestFileSchema,
  MetaAppManifestFileSchema,
]);
export type UnifiedAppManifest = z.infer<typeof UnifiedAppManifestSchema>;

const BaseAppDefinitionFields = {
  slug: z
    .string()
    .min(1)
    .regex(/^[a-z0-9-]+$/, 'App slug must be lowercase kebab-case.'),
  scope: AppScopeNamespaceSchema,
  summary: z.string().min(1).max(400),
  portal: PortalMetadataSchema.default({}),
};

export const GitHubAppDefinitionSchema = z.object({
  ...BaseAppDefinitionFields,
  provider: z.literal('github'),
  config: GitHubManifestPayloadSchema,
});
export type GitHubAppDefinition = z.infer<typeof GitHubAppDefinitionSchema>;

export const GitHubOAuthAppDefinitionSchema = z.object({
  ...BaseAppDefinitionFields,
  provider: z.literal('github-oauth'),
  config: GitHubOAuthManifestPayloadSchema,
});
export type GitHubOAuthAppDefinition = z.infer<typeof GitHubOAuthAppDefinitionSchema>;

export const GCloudAppDefinitionSchema = z.object({
  ...BaseAppDefinitionFields,
  provider: z.literal('gcloud'),
  config: GCloudManifestPayloadSchema,
});
export type GCloudAppDefinition = z.infer<typeof GCloudAppDefinitionSchema>;

export const DiscordAppDefinitionSchema = z.object({
  ...BaseAppDefinitionFields,
  provider: z.literal('discord'),
  config: DiscordManifestPayloadSchema,
});
export type DiscordAppDefinition = z.infer<typeof DiscordAppDefinitionSchema>;

export const MetaAppDefinitionSchema = z.object({
  ...BaseAppDefinitionFields,
  provider: z.literal('meta'),
  config: MetaManifestPayloadSchema,
});
export type MetaAppDefinition = z.infer<typeof MetaAppDefinitionSchema>;

export const UnifiedAppDefinitionSchema = z.discriminatedUnion('provider', [
  GitHubAppDefinitionSchema,
  GitHubOAuthAppDefinitionSchema,
  GCloudAppDefinitionSchema,
  DiscordAppDefinitionSchema,
  MetaAppDefinitionSchema,
]);
export type UnifiedAppDefinition = z.infer<typeof UnifiedAppDefinitionSchema>;
export type UnifiedAppDefinitionInput = z.input<typeof UnifiedAppDefinitionSchema>;

import { z } from 'zod';
import { AppLiveStateSchema } from './app.schema';

export const DriftFieldKeySchema = z.enum([
  'name',
  'description',
  'homepage_url',
  'webhook_url',
  'permissions',
  'events',
  'terms_of_service_url',
  'privacy_policy_url',
  'interactions_endpoint_url',
  'install_params',
  'tags',
  'bot_public',
  'guild_members_intent',
  'team_owner',
  'client_id',
  'redirect_url',
  'cloudflare_idp_fetch',
]);
export type DriftFieldKey = z.infer<typeof DriftFieldKeySchema>;

export const AppDriftDiffItemSchema = z.object({
  field: DriftFieldKeySchema,
  label: z.string().min(1),
  expected: z.string(),
  actual: z.string(),
  autoReconcilable: z.boolean(),
  manualInstruction: z.string().min(1),
});
export type IAppDriftDiffItem = z.infer<typeof AppDriftDiffItemSchema>;

export const AppDriftReportSchema = z.object({
  slug: z.string().min(1),
  expectedName: z.string().min(1),
  liveName: z.string().nullable(),
  liveSlug: z.string().nullable(),
  appId: z.string().nullable(),
  state: AppLiveStateSchema,
  settingsUrl: z.url().nullable(),
  diffs: z.array(AppDriftDiffItemSchema),
  checkedAt: z.string().min(1),
});
export type IAppDriftReport = z.infer<typeof AppDriftReportSchema>;

export const AllAppsDriftResponseSchema = z.object({
  checkedAt: z.string().min(1),
  apps: z.array(AppDriftReportSchema),
});
export type IAllAppsDriftResponse = z.infer<typeof AllAppsDriftResponseSchema>;

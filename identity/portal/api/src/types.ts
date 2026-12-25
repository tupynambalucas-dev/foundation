export interface AppDriftPointerAlert {
  provider: 'github' | 'gcloud' | 'discord' | 'meta';
  appSlug: string;
  appName: string;
  driftCount: number;
  severity?: 'info' | 'warning' | 'critical' | 'success';
  trigger?: 'scheduled-drift' | 'manifest-push' | 'manual-audit';
  portalDriftUrl?: string;
  checkedAt?: string;
}

export interface PlatformAlertDispatchPayload {
  channel: 'contact' | 'identity' | 'prs' | 'security' | 'deploys' | 'releases' | 'changelogs';
  severity?: 'info' | 'warning' | 'critical' | 'success';
  title: string;
  summary: string;
  source?: string;
  details?: Record<string, string>;
  actionUrl?: string;
  sendEmail?: boolean;
  sendDiscord?: boolean;
}

export interface NotificationsServiceBinding {
  dispatchAppChange(alert: AppDriftPointerAlert): Promise<{ ok: boolean }>;
  dispatchAlert?(alert: PlatformAlertDispatchPayload): Promise<{ ok: boolean }>;
}

export interface PortalEnv {
  ASSETS: Fetcher;
  PR_GATE_WORKFLOW: Workflow<PrGateParams>;
  NOTIFICATIONS?: NotificationsServiceBinding;
  GITHUB_WEBHOOK_SECRET?: string;
  GUARDIAN_APP_ID?: string;
  GUARDIAN_APP_INSTALLATION_ID?: string;
  GUARDIAN_APP_PRIVATE_KEY_BASE64?: string;
  PORTAL_STATE_SECRET?: string;
  INFISICAL_CLIENT_ID?: string;
  INFISICAL_CLIENT_SECRET?: string;
  INFISICAL_PROJECT_ID?: string;
  INFISICAL_PLATFORM_PROJECT_ID?: string;
  INFISICAL_API_URL?: string;
  DISCORD_BOT_TOKEN?: string;
  ORG_COMMUNITY_DISCORD_BOT_TOKEN?: string;
  ORG_OPS_DISCORD_BOT_TOKEN?: string;
  CF_ACCESS_TEAM_DOMAIN?: string;
  CF_ACCESS_AUD?: string;
  CLOUDFLARE_ACCESS_READ_TOKEN?: string;
  CLOUDFLARE_ACCOUNT_ID?: string;
  TURNSTILE_SECRET?: string;
  TURNSTILE_HOSTNAMES?: string;
}

export interface PrGateParams {
  owner: string;
  repo: string;
  pullNumber: number;
  headSha: string;
  authorLogin: string;
  authorId?: number;
  authorType?: string;
  title: string;
  body: string;
  deliveryId: string;
}

export interface GateOutcome {
  passed: boolean;
  reason: string;
}

export interface PrGateEvaluationResult {
  approved: boolean;
  alreadyApproved: boolean;
  headSha: string;
  gates: {
    ci: GateOutcome;
    signatures: GateOutcome;
    rbac: GateOutcome;
    security: GateOutcome;
    semantic: GateOutcome;
    botConfinement: GateOutcome;
  };
}

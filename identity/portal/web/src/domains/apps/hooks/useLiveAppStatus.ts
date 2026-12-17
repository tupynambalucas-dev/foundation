import { useEffect, useState } from 'react';
import {
  AppsStatusResponseSchema,
  type IAppRecord,
  PORTAL_API_ROUTES,
} from '@tupynambalucas-dev/identity-portal-core';

const LIVE_STATUS_PROVIDERS = new Set(['github', 'discord', 'meta']);

/**
 * Hydrates static catalog records with live provider state (synced | drifted | unprovisioned)
 * from GET /api/apps/status across GitHub, Discord, and Meta apps.
 * Falls back gracefully to the static SSOT catalog on network failure.
 */
export function useLiveAppStatus(initialApps: IAppRecord[]): IAppRecord[] {
  const [apps, setApps] = useState<IAppRecord[]>(initialApps);

  useEffect(() => {
    let active = true;

    async function fetchLiveStatus() {
      try {
        const res = await fetch(PORTAL_API_ROUTES.appsStatus, {
          headers: { Accept: 'application/json' },
        });
        if (!res.ok) return;
        const parsed = AppsStatusResponseSchema.safeParse(await res.json());
        if (!active || !parsed.success) return;
        const payload = parsed.data;

        const bySlug = new Map(payload.apps.map((item) => [item.slug, item]));

        setApps(
          initialApps.map((app) => {
            if (!LIVE_STATUS_PROVIDERS.has(app.provider)) return app;
            const live = bySlug.get(app.slug);
            if (!live) return app;

            if (live.state === 'synced' && live.appId) {
              return {
                ...app,
                appId: live.appId,
                status: 'Active in Production',
                liveState: 'synced',
                driftCount: 0,
                liveName: live.liveName,
                liveSlug: live.liveSlug,
              };
            }

            if (live.state === 'drifted' && live.appId) {
              return {
                ...app,
                appId: live.appId,
                status: 'Drift Detected',
                liveState: 'drifted',
                driftCount: live.driftCount,
                liveName: live.liveName,
                liveSlug: live.liveSlug,
              };
            }

            return {
              ...app,
              appId: 'Pending Provisioning',
              status: 'Pending Provisioning',
              liveState: 'unprovisioned',
              driftCount: 0,
              liveName: null,
              liveSlug: null,
            };
          })
        );
      } catch {
        // Non-fatal: keep static SSOT catalog rendered
      }
    }

    void fetchLiveStatus();
    return () => {
      active = false;
    };
  }, [initialApps]);

  return apps;
}

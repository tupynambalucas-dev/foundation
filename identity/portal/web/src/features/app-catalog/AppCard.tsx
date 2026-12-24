import React from 'react';
import type { IAppRecord } from '@tupynambalucas-dev/identity-portal-core';
import { Badge } from '@/shared/ui/Badge';
import { Link } from '@/shared/router/useRouter';
import { KeyIcon, ServerIcon, CloudIcon, ArrowRightIcon } from '@/shared/ui/Icons';

export const AppCard: React.FC<{ app: IAppRecord }> = ({ app }) => {
  const providerIcon = {
    github: <KeyIcon className="text-blue-400" size={18} />,
    'github-oauth': <KeyIcon className="text-cyan-400" size={18} />,
    gcloud: <CloudIcon className="text-emerald-400" size={18} />,
    workspace: <ServerIcon className="text-purple-400" size={18} />,
    discord: <ServerIcon className="text-indigo-400" size={18} />,
    meta: <CloudIcon className="text-sky-400" size={18} />,
  }[app.provider];

  const providerBadgeVariant = {
    github: 'blue' as const,
    'github-oauth': 'blue' as const,
    gcloud: 'emerald' as const,
    workspace: 'purple' as const,
    discord: 'purple' as const,
    meta: 'blue' as const,
  }[app.provider];

  return (
    <div className="glass-card rounded-xl p-6 flex flex-col justify-between transition-all duration-200">
      <div>
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-slate-800/80 border border-slate-700/60">
              {providerIcon}
            </div>
            <div>
              <span className="text-xs font-mono uppercase tracking-wider text-slate-400 font-semibold block">
                {app.provider.toUpperCase()}
              </span>
              <h3 className="font-semibold text-slate-100 text-base">{app.name}</h3>
            </div>
          </div>
          <Badge variant={providerBadgeVariant}>{app.tier}</Badge>
        </div>

        <p className="text-sm text-slate-300 leading-relaxed mb-4">{app.description}</p>

        <div className="space-y-2 mb-6">
          {app.appId && (
            <div className="flex items-center justify-between text-xs font-mono py-1 px-2.5 rounded bg-slate-900/60 border border-slate-800">
              <span className="text-slate-400">App ID:</span>
              <span className="text-blue-400 font-semibold">{app.appId}</span>
            </div>
          )}
          {app.clientId && (
            <div className="flex items-center justify-between text-xs font-mono py-1 px-2.5 rounded bg-slate-900/60 border border-slate-800">
              <span className="text-slate-400">Client ID:</span>
              <span
                className="text-emerald-400 font-semibold truncate max-w-[200px]"
                title={app.clientId}
              >
                {app.clientId}
              </span>
            </div>
          )}
          <div className="flex flex-wrap gap-1 mt-2">
            {app.scopes.map((scope) => (
              <span
                key={scope}
                className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-800/60 text-slate-400 border border-slate-700/40"
              >
                {scope}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between gap-2">
        {app.liveState === 'drifted' ? (
          <span className="inline-flex items-center gap-1.5 text-xs font-mono text-amber-400">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse"></span>
            Drift Detectado ({app.driftCount ?? 0})
          </span>
        ) : app.liveState === 'unprovisioned' || app.appId === 'Pending Provisioning' ? (
          <span className="inline-flex items-center gap-1.5 text-xs font-mono text-slate-400">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse"></span>
            {app.status}
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 text-xs font-mono text-emerald-400">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
            {app.status}
          </span>
        )}

        <div className="flex items-center gap-3">
          {(app.provider === 'github' ||
            app.provider === 'github-oauth' ||
            app.provider === 'discord') &&
            app.liveState === 'drifted' && (
              <a
                href={`/apps/${encodeURIComponent(app.slug)}/drift`}
                className="inline-flex items-center gap-1 text-xs font-medium text-amber-400 hover:text-amber-300 transition-colors"
              >
                Ver Drift
                <ArrowRightIcon size={14} />
              </a>
            )}
          {app.provider === 'github' &&
            app.provisioningMode !== 'manual-ui' &&
            (app.liveState === 'unprovisioned' || app.appId === 'Pending Provisioning') && (
              <a
                href={`/api/github/provision?tier=${encodeURIComponent(app.slug)}`}
                className="inline-flex items-center gap-1 text-xs font-medium text-amber-400 hover:text-amber-300 transition-colors"
              >
                Provisionar
                <ArrowRightIcon size={14} />
              </a>
            )}
          <Link
            to={app.landingUrl}
            className="inline-flex items-center gap-1 text-xs font-medium text-blue-400 hover:text-blue-300 transition-colors"
          >
            Ver Detalhes
            <ArrowRightIcon size={14} />
          </Link>
        </div>
      </div>
    </div>
  );
};

import React, { useEffect, useState } from 'react';
import {
  AllAppsDriftResponseSchema,
  AppDriftReportSchema,
  PORTAL_API_ROUTES,
  type IAppDriftReport,
} from '@tupynambalucas-dev/identity-portal-core';
import { APPS_DATA } from '@/domains/apps/apps.data';
import { Link } from '@/shared/router/useRouter';
import { Badge } from '@/shared/ui/Badge';
import { CheckCircleIcon, ExternalLinkIcon, ShieldCheckIcon } from '@/shared/ui/Icons';

interface DriftFetchState {
  loading: boolean;
  error: string | null;
  authBlocked: boolean;
  reports: IAppDriftReport[];
  checkedAt: string | null;
}

const DriftReportCard: React.FC<{ report: IAppDriftReport }> = ({ report }) => {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const provider = APPS_DATA.find((app) => app.slug === report.slug)?.provider ?? 'github';
  const isDiscord = provider === 'discord';
  const isMeta = provider === 'meta';
  const providerLabel = isDiscord
    ? 'Discord Developer Portal'
    : isMeta
      ? 'Meta for Developers'
      : 'GitHub';
  const isGitHub = provider === 'github';

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      // Clipboard API unavailable in non-secure context
    }
  };

  const stateBadge =
    report.state === 'synced' ? (
      <Badge variant="emerald">Sincronizado</Badge>
    ) : report.state === 'drifted' ? (
      <Badge variant="amber">Drift Detectado ({report.diffs.length})</Badge>
    ) : (
      <Badge variant="slate">Pendente de Provisionamento</Badge>
    );

  return (
    <div className="glass-card rounded-2xl p-6 sm:p-8 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <span className="text-xs font-mono uppercase tracking-wider text-slate-400 block">
            {report.slug}
          </span>
          <h2 className="text-xl font-bold text-slate-100">{report.expectedName}</h2>
          <div className="mt-2 flex flex-wrap gap-4 text-xs font-mono text-slate-400">
            <span>
              App ID: <strong className="text-blue-400">{report.appId || 'N/A'}</strong>
            </span>
            <span>
              Nome Ao Vivo: <strong className="text-slate-200">{report.liveName || 'N/A'}</strong>
            </span>
            <span>
              Slug Ao Vivo: <strong className="text-slate-200">{report.liveSlug || 'N/A'}</strong>
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {stateBadge}
          {report.settingsUrl && (
            <a
              href={report.settingsUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 text-white hover:bg-blue-500 transition-colors"
            >
              Open {providerLabel} Settings
              <ExternalLinkIcon size={12} />
            </a>
          )}
        </div>
      </div>

      {report.state === 'synced' ? (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center gap-3 text-sm text-emerald-200">
          <CheckCircleIcon size={18} className="text-emerald-400 shrink-0" />
          <span>
            No divergence detected. The live {providerLabel} application is 100% aligned with the
            Git SSOT manifest.
          </span>
        </div>
      ) : report.state === 'unprovisioned' ? (
        <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-300">
          <span>
            Credentials not found in Infisical Cloud or rejected by the upstream {providerLabel}{' '}
            API.
          </span>
          {isGitHub && (
            <a
              href={`/api/github/provision?tier=${encodeURIComponent(report.slug)}`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold bg-amber-500 text-slate-950 hover:bg-amber-400 transition-colors"
            >
              Provision via Manifest Flow
            </a>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {report.diffs.map((diff) => {
            const copyId = `${report.slug}:${diff.field}`;
            return (
              <div
                key={copyId}
                className="rounded-xl bg-slate-900/80 border border-slate-800 overflow-hidden"
              >
                <div className="px-4 py-3 bg-slate-900 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-semibold text-amber-400">
                      {diff.field}
                    </span>
                    <span className="text-xs text-slate-300">- {diff.label}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleCopy(copyId, diff.expected)}
                    className="px-2.5 py-1 rounded text-xs font-mono bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
                  >
                    {copiedKey === copyId ? 'Copiado' : 'Copiar Valor Esperado'}
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-800">
                  <div className="p-4">
                    <div className="text-[11px] font-mono uppercase tracking-wider text-emerald-400 mb-2">
                      Esperado (Git SSOT)
                    </div>
                    <pre className="text-xs font-mono text-slate-200 whitespace-pre-wrap break-words bg-slate-950/60 p-3 rounded border border-slate-800/80 max-h-60 overflow-auto">
                      {diff.expected}
                    </pre>
                  </div>
                  <div className="p-4">
                    <div className="text-[11px] font-mono uppercase tracking-wider text-amber-400 mb-2">
                      Live ({providerLabel})
                    </div>
                    <pre className="text-xs font-mono text-slate-300 whitespace-pre-wrap break-words bg-slate-950/60 p-3 rounded border border-slate-800/80 max-h-60 overflow-auto">
                      {diff.actual}
                    </pre>
                  </div>
                </div>

                <div className="px-4 py-2.5 bg-slate-950/50 border-t border-slate-800 text-xs text-slate-400">
                  <strong className="text-slate-300">Ação recomendada:</strong>{' '}
                  {diff.manualInstruction}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export const AppDriftView: React.FC<{ slug?: string }> = ({ slug }) => {
  const [state, setState] = useState<DriftFetchState>({
    loading: true,
    error: null,
    authBlocked: false,
    reports: [],
    checkedAt: null,
  });

  useEffect(() => {
    let active = true;

    async function loadDrift() {
      setState((prev) => ({ ...prev, loading: true, error: null, authBlocked: false }));
      try {
        const endpoint = slug
          ? `${PORTAL_API_ROUTES.adminAppDriftPrefix}${encodeURIComponent(slug)}/drift`
          : PORTAL_API_ROUTES.adminDrift;

        const res = await fetch(endpoint, {
          headers: { Accept: 'application/json' },
          credentials: 'same-origin',
          redirect: 'manual',
        });

        if (!active) return;

        if (
          res.type === 'opaqueredirect' ||
          res.status === 0 ||
          (res.status >= 300 && res.status < 400) ||
          res.status === 401 ||
          res.status === 403
        ) {
          setState({
            loading: false,
            error:
              'Sessão Cloudflare Access ausente ou expirada. Autentique-se com sua identidade de mantenedor para inspecionar divergências privadas.',
            authBlocked: true,
            reports: [],
            checkedAt: null,
          });
          return;
        }

        if (!res.ok) {
          const body = (await res.json().catch(() => ({}))) as { error?: string };
          setState({
            loading: false,
            error: body.error || `Falha ao consultar relatório de drift (HTTP ${res.status}).`,
            authBlocked: false,
            reports: [],
            checkedAt: null,
          });
          return;
        }

        const raw = await res.json();
        if (slug) {
          const parsed = AppDriftReportSchema.safeParse(raw);
          if (!parsed.success) {
            throw new Error('Invalid AppDriftReport payload returned by API.');
          }
          setState({
            loading: false,
            error: null,
            authBlocked: false,
            reports: [parsed.data],
            checkedAt: parsed.data.checkedAt,
          });
        } else {
          const parsed = AllAppsDriftResponseSchema.safeParse(raw);
          if (!parsed.success) {
            throw new Error('Invalid AllAppsDriftResponse payload returned by API.');
          }
          setState({
            loading: false,
            error: null,
            authBlocked: false,
            reports: parsed.data.apps,
            checkedAt: parsed.data.checkedAt,
          });
        }
      } catch (err) {
        if (!active) return;
        setState({
          loading: false,
          error: err instanceof Error ? err.message : 'Erro inesperado ao carregar drift.',
          authBlocked: false,
          reports: [],
          checkedAt: null,
        });
      }
    }

    void loadDrift();
    return () => {
      active = false;
    };
  }, [slug]);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4 text-xs font-mono">
          <Link to="/" className="text-blue-400 hover:text-blue-300">
            &larr; Catálogo
          </Link>
          {slug && (
            <>
              <span className="text-slate-600">/</span>
              <Link to={`/apps/${slug}`} className="text-blue-400 hover:text-blue-300">
                Detalhes ({slug})
              </Link>
              <span className="text-slate-600">/</span>
              <a href="/admin/drift" className="text-slate-400 hover:text-slate-200">
                Visão Geral de Drift
              </a>
            </>
          )}
        </div>
        {state.checkedAt && (
          <span className="text-xs font-mono text-slate-500">
            Verificado em {new Date(state.checkedAt).toLocaleString('pt-BR')}
          </span>
        )}
      </div>

      <div className="flex items-center gap-3">
        <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400">
          <ShieldCheckIcon size={24} />
        </div>
        <div>
          <span className="text-xs font-mono uppercase tracking-wider text-slate-400 block">
            Cloudflare Access Zero Trust
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-100">
            {slug ? `Auditoria de Drift: ${slug}` : 'Painel de Drift de Identidades'}
          </h1>
        </div>
      </div>

      {state.loading && (
        <div className="glass-card rounded-2xl p-8 text-sm font-mono text-slate-400">
          Consultando estado ao vivo por App ID imutável (Infisical + GitHub API)...
        </div>
      )}

      {!state.loading && state.error && (
        <div
          className={`rounded-2xl p-6 border text-sm flex flex-wrap items-center justify-between gap-4 ${
            state.authBlocked
              ? 'bg-amber-500/10 border-amber-500/30 text-amber-200'
              : 'bg-red-500/10 border-red-500/30 text-red-200'
          }`}
        >
          <span>{state.error}</span>
          {state.authBlocked && (
            <a
              href={slug ? `/apps/${encodeURIComponent(slug)}/drift` : '/admin/drift'}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-amber-500 text-slate-950 hover:bg-amber-400 transition-colors"
            >
              Autenticar via Cloudflare Access
            </a>
          )}
        </div>
      )}

      {!state.loading &&
        !state.error &&
        state.reports.map((report) => <DriftReportCard key={report.slug} report={report} />)}
    </div>
  );
};

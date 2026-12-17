import React, { useState } from 'react';
import type { ProviderType } from '@tupynambalucas-dev/identity-portal-core';
import { APPS_DATA } from '@/domains/apps/apps.data';
import { useLiveAppStatus } from '@/domains/apps/hooks/useLiveAppStatus';
import { AppCard } from './AppCard';
import { SearchIcon, ShieldCheckIcon, TerminalIcon, KeyIcon } from '@/shared/ui/Icons';
import { Link } from '@/shared/router/useRouter';

const CATALOG_FILTERS = ['all', 'github', 'discord', 'workspace', 'meta'] as const;
type CatalogFilter = (typeof CATALOG_FILTERS)[number];

const FILTER_LABELS: Record<CatalogFilter, string> = {
  all: 'All Apps',
  github: 'GitHub Apps',
  discord: 'Discord Bots',
  workspace: 'Google Workspace',
  meta: 'Meta Business',
};

export const AppCatalogView: React.FC = () => {
  const [selectedFilter, setSelectedFilter] = useState<'all' | ProviderType>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const liveApps = useLiveAppStatus(APPS_DATA);

  const filteredApps = liveApps.filter((app) => {
    const matchesFilter = selectedFilter === 'all' || app.provider === selectedFilter;
    const matchesSearch =
      searchQuery === '' ||
      app.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (app.appId && app.appId.includes(searchQuery)) ||
      (app.clientId && app.clientId.toLowerCase().includes(searchQuery.toLowerCase()));

    return matchesFilter && matchesSearch;
  });

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Hero Header */}
      <div className="mb-12 text-center sm:text-left">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono font-medium bg-blue-500/10 text-blue-400 border border-blue-500/20 mb-4">
          <KeyIcon size={14} />
          Sovereign Trust & Machine Identity Portal
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-100 tracking-tight">
          Corporate Applications & Machine Identities
        </h1>
        <p className="mt-3 text-base text-slate-400 max-w-3xl leading-relaxed">
          Authoritative software identity catalog for{' '}
          <span className="text-slate-200 font-semibold">tupynambalucas-dev</span>. Enforcing
          least-privilege ephemeral credentials, declarative GitOps drift detection, OAuth brand
          verification, and legal compliance across GitHub, Google Cloud, Discord, and Meta.
        </p>

        {/* Action quick links */}
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Link
            to="/privacy"
            className="px-4 py-2 rounded-lg text-xs font-medium bg-slate-800 text-slate-200 border border-slate-700 hover:bg-slate-700 transition-colors"
          >
            Canonical Privacy Policy
          </Link>
          <Link
            to="/data-deletion"
            className="px-4 py-2 rounded-lg text-xs font-medium bg-slate-800 text-slate-200 border border-slate-700 hover:bg-slate-700 transition-colors"
          >
            User Data Deletion
          </Link>
          <Link
            to="/apps/org-workspace"
            className="px-4 py-2 rounded-lg text-xs font-medium bg-slate-800 text-slate-200 border border-slate-700 hover:bg-slate-700 transition-colors"
          >
            Org Workspace (Google Cloud)
          </Link>
          <Link
            to="/apps/org-guardian"
            className="px-4 py-2 rounded-lg text-xs font-medium bg-slate-800 text-slate-200 border border-slate-700 hover:bg-slate-700 transition-colors"
          >
            Org Guardian (7-Gate PR)
          </Link>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-8">
        <div className="flex items-center gap-1.5 p-1 rounded-lg bg-slate-900 border border-slate-800 w-full sm:w-auto overflow-x-auto">
          {CATALOG_FILTERS.map((filter) => {
            const isActive = selectedFilter === filter;
            return (
              <button
                key={filter}
                onClick={() => setSelectedFilter(filter)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                }`}
              >
                {FILTER_LABELS[filter]}
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-64">
          <input
            type="text"
            placeholder="Search by name, id, or scope..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500 transition-colors"
          />
          <div className="absolute left-3 top-2.5 text-slate-500 pointer-events-none">
            <SearchIcon size={14} />
          </div>
        </div>
      </div>

      {/* Grid of Applications */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredApps.map((app) => (
          <AppCard key={app.id} app={app} />
        ))}
      </div>

      {/* Operational Highlights Section */}
      <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-card rounded-xl p-6">
          <div className="p-2.5 rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-400 w-fit mb-4">
            <ShieldCheckIcon size={20} />
          </div>
          <h3 className="font-semibold text-slate-200 text-base mb-2">
            Ephemeral Zero-Disk Secrets
          </h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Private keys reside exclusively in Infisical Cloud and Cloudflare Worker Secrets. CI
            workflows and Edge Workflows mint short-lived, repository-scoped tokens natively via
            OIDC and Web Crypto.
          </p>
        </div>

        <div className="glass-card rounded-xl p-6">
          <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 w-fit mb-4">
            <TerminalIcon size={20} />
          </div>
          <h3 className="font-semibold text-slate-200 text-base mb-2">WinFsp & Rclone Engine</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Windows and WSL2 drive mounting with local SSD caching, direct cloud-to-cloud transfers
            without local bandwidth saturation, and encrypted incremental backups.
          </p>
        </div>

        <div className="glass-card rounded-xl p-6">
          <div className="p-2.5 rounded-lg bg-purple-500/10 border border-purple-500/20 text-purple-400 w-fit mb-4">
            <KeyIcon size={20} />
          </div>
          <h3 className="font-semibold text-slate-200 text-base mb-2">Multi-Provider Compliance</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Canonical Privacy Policy, Terms of Service, and User Data Deletion endpoints powering
            Google OAuth Brand Verification, GitHub App governance, Discord bots, and Meta App
            Review.
          </p>
        </div>
      </div>
    </div>
  );
};

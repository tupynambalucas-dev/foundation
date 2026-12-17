import React from 'react';
import { DATA_DELETION_CONTENT } from '@tupynambalucas-dev/identity-portal-core';
import { Link } from '@/shared/router/useRouter';
import { ShieldCheckIcon, FileTextIcon } from '@/shared/ui/Icons';
import { Badge } from '@/shared/ui/Badge';

export const DataDeletionView: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-4">
        <Link to="/" className="text-xs font-mono text-blue-400 hover:text-blue-300">
          &larr; Back to Application Catalog
        </Link>
      </div>

      <div className="glass-card rounded-2xl p-8 sm:p-12 mb-10">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
              <ShieldCheckIcon size={24} />
            </div>
            <div>
              <span className="text-xs font-mono text-emerald-400 font-semibold uppercase tracking-wider block">
                LGPD, GDPR & Meta Platform Compliance
              </span>
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-100">
                {DATA_DELETION_CONTENT.title}
              </h1>
            </div>
          </div>
          <Badge variant="emerald">Version: {DATA_DELETION_CONTENT.version}</Badge>
        </div>

        <div className="py-4 flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-slate-500 border-b border-slate-800/60 mb-8">
          <span>Last updated: {DATA_DELETION_CONTENT.lastUpdated}</span>
          <span>Organization: {DATA_DELETION_CONTENT.organization}</span>
        </div>

        <div className="space-y-10">
          {DATA_DELETION_CONTENT.sections.map((section) => (
            <section key={section.id} id={section.id} className="scroll-mt-24">
              <h2 className="text-lg sm:text-xl font-bold text-slate-100 mb-4 flex items-baseline gap-2">
                <span className="text-emerald-400 font-mono text-sm">{section.number}.</span>
                {section.title}
              </h2>
              <div className="space-y-3 text-sm text-slate-300 leading-relaxed">
                {section.paragraphs.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>
            </section>
          ))}
        </div>

        <div className="mt-12 pt-8 border-t border-slate-800 flex flex-wrap items-center justify-between gap-4 text-xs font-mono text-slate-400">
          <div className="flex items-center gap-2">
            <FileTextIcon size={16} className="text-emerald-400" />
            <span>Contact: {DATA_DELETION_CONTENT.contactEmail}</span>
          </div>
          <Link to="/privacy" className="text-blue-400 hover:text-blue-300">
            View Privacy Policy &rarr;
          </Link>
        </div>
      </div>
    </div>
  );
};

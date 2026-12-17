import React from 'react';
import { RouterProvider, useRouter } from './shared/router/useRouter';
import { Header } from './shared/ui/Header';
import { Footer } from './shared/ui/Footer';
import { NotFoundView } from './shared/ui/NotFoundView';
import { TurnstileWidget } from './shared/security/TurnstileWidget';
import { AppCatalogView } from './features/app-catalog/AppCatalogView';
import { AppDetailView } from './features/app-detail/AppDetailView';
import { AppDriftView } from './features/app-drift/AppDriftView';
import { DataDeletionView } from './features/legal-portal/DataDeletionView';
import { PrivacyView } from './features/legal-portal/PrivacyView';
import { TermsView } from './features/legal-portal/TermsView';

const RouteRenderer: React.FC = () => {
  const { path } = useRouter();

  const normalizedPath = path.length > 1 && path.endsWith('/') ? path.slice(0, -1) : path;

  if (normalizedPath === '' || normalizedPath === '/') {
    return <AppCatalogView />;
  }

  if (normalizedPath === '/privacy' || normalizedPath === '/privacy.html') {
    return <PrivacyView />;
  }

  if (normalizedPath === '/terms' || normalizedPath === '/terms.html') {
    return <TermsView />;
  }

  if (normalizedPath === '/data-deletion' || normalizedPath === '/data-deletion.html') {
    return <DataDeletionView />;
  }

  if (
    normalizedPath === '/workspace' ||
    normalizedPath === '/workspace/index.html' ||
    normalizedPath === '/rclone' ||
    normalizedPath === '/rclone/index.html'
  ) {
    return <AppDetailView slug="org-workspace" />;
  }

  if (normalizedPath === '/admin/drift') {
    return <AppDriftView />;
  }

  if (normalizedPath.startsWith('/apps/')) {
    const subPath = normalizedPath.slice('/apps/'.length);
    if (subPath.endsWith('/drift')) {
      const driftSlug = subPath.slice(0, -'/drift'.length);
      if (driftSlug.length > 0 && !driftSlug.includes('/')) {
        return <AppDriftView slug={driftSlug} />;
      }
    }
    const rawSlug = subPath.replace(/\.html$/, '');
    if (rawSlug.length > 0 && !rawSlug.includes('/')) {
      return <AppDetailView slug={rawSlug} />;
    }
  }

  return <NotFoundView />;
};

export const App: React.FC<{ initialPath?: string }> = ({ initialPath }) => {
  return (
    <RouterProvider initialPath={initialPath}>
      <div className="flex flex-col min-h-screen">
        <Header />
        <main className="flex-1">
          <RouteRenderer />
        </main>
        <Footer />
        <TurnstileWidget
          action="portal-preclearance"
          appearance="interaction-only"
          className="fixed bottom-4 right-4 z-40"
        />
      </div>
    </RouterProvider>
  );
};

export default App;

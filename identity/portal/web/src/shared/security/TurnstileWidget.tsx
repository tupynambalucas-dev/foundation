import React, { useEffect, useRef } from 'react';

const TURNSTILE_SCRIPT_SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
const TURNSTILE_SCRIPT_ID = 'cf-turnstile-api-script';

interface TurnstileRenderOptions {
  sitekey: string;
  action?: string;
  theme?: 'light' | 'dark' | 'auto';
  appearance?: 'always' | 'execute' | 'interaction-only';
  callback?: (token: string) => void;
  'expired-callback'?: () => void;
  'error-callback'?: () => void;
}

interface CloudflareTurnstileApi {
  render: (container: HTMLElement, options: TurnstileRenderOptions) => string;
  reset: (widgetId?: string) => void;
  remove: (widgetId?: string) => void;
}

declare global {
  interface Window {
    turnstile?: CloudflareTurnstileApi;
  }
}

export interface TurnstileWidgetProps {
  siteKey?: string;
  action?: string;
  theme?: 'light' | 'dark' | 'auto';
  appearance?: 'always' | 'execute' | 'interaction-only';
  onVerify?: (token: string) => void;
  onExpire?: () => void;
  onError?: () => void;
  className?: string;
}

function resolveDefaultSiteKey(): string {
  // Defensive guard for SSG (prerender.ts runs under Node/tsx where import.meta.env may be undefined)
  if (typeof import.meta !== 'undefined' && import.meta.env?.VITE_TURNSTILE_SITE_KEY) {
    return import.meta.env.VITE_TURNSTILE_SITE_KEY.trim();
  }
  return '';
}

function ensureTurnstileScript(onReady: () => void): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return;
  }

  if (window.turnstile) {
    onReady();
    return;
  }

  const existing = document.getElementById(TURNSTILE_SCRIPT_ID) as HTMLScriptElement | null;
  if (existing) {
    existing.addEventListener('load', onReady, { once: true });
    return;
  }

  const script = document.createElement('script');
  script.id = TURNSTILE_SCRIPT_ID;
  script.src = TURNSTILE_SCRIPT_SRC;
  script.async = true;
  script.defer = true;
  script.addEventListener('load', onReady, { once: true });
  document.head.appendChild(script);
}

/**
 * SSG-safe Cloudflare Turnstile widget wrapper using explicit rendering.
 * Issues a cf_clearance pre-clearance cookie when enabled on the Cloudflare widget
 * and forwards single-use tokens to onVerify().
 */
export const TurnstileWidget: React.FC<TurnstileWidgetProps> = ({
  siteKey,
  action = 'portal-preclearance',
  theme = 'dark',
  appearance = 'interaction-only',
  onVerify,
  onExpire,
  onError,
  className,
}) => {
  const resolvedSiteKey = (siteKey ?? resolveDefaultSiteKey()).trim();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const widgetIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (!resolvedSiteKey || !containerRef.current) {
      return;
    }

    let cancelled = false;

    const mountWidget = () => {
      if (cancelled || !containerRef.current || !window.turnstile) {
        return;
      }
      if (widgetIdRef.current) {
        window.turnstile.remove(widgetIdRef.current);
        widgetIdRef.current = null;
      }
      widgetIdRef.current = window.turnstile.render(containerRef.current, {
        sitekey: resolvedSiteKey,
        action,
        theme,
        appearance,
        callback: onVerify,
        'expired-callback': onExpire,
        'error-callback': onError,
      });
    };

    ensureTurnstileScript(mountWidget);

    return () => {
      cancelled = true;
      if (widgetIdRef.current && window.turnstile) {
        window.turnstile.remove(widgetIdRef.current);
        widgetIdRef.current = null;
      }
    };
  }, [resolvedSiteKey, action, theme, appearance, onVerify, onExpire, onError]);

  if (!resolvedSiteKey) {
    return null;
  }

  return <div ref={containerRef} className={className} data-turnstile-action={action} />;
};

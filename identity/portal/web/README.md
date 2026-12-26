# Identity Portal Web (`@tupynambalucas-dev/identity-portal-web`)

React 19 + Vite + Tailwind CSS v4 Feature-Sliced Design (FSD) Static Site Generated (SSG) governance portal serving `https://identity-portal.tupynambalucas.dev`.

---

## 1. Overview

`scripts/prerender.ts` statically pre-renders 15 HTML routes at build time (`/`, `/privacy`, `/terms`, `/data-deletion`, `/workspace`, `/rclone`, and all 9 `/apps/<slug>` detail pages) from `@tupynambalucas-dev/identity-core`, then hydrates live GitHub, Discord, and Meta app states dynamically in the browser via `GET /api/apps/status`.

### Directory Layout (FSD)

```text
web/
├── public/                     # _headers (CSP/HSTS/X-Frame-Options) & robots.txt
├── scripts/
│   └── prerender.ts            # 15-route SSG HTML compiler
└── src/
    ├── domains/apps/           # SSOT catalog loader & useLiveAppStatus hook
    ├── features/
    │   ├── app-catalog/        # Filterable multi-provider catalog (github, discord, workspace, meta)
    │   ├── app-detail/         # Canonical app detail & 1-click Discord/GitHub install views
    │   ├── app-drift/          # Zero Trust protected provider-aware drift inspection panel
    │   └── legal-portal/       # PrivacyView, TermsView, DataDeletionView
    └── shared/
        ├── router/             # Lightweight SPA/SSG client router
        ├── security/           # TurnstileWidget (Pre-Clearance)
        └── ui/                 # Badge, Footer, Header, Icons, NotFoundView
```

---

## 2. Development Scripts

```bash
pnpm --filter @tupynambalucas-dev/identity-portal-web dev
pnpm --filter @tupynambalucas-dev/identity-portal-web build
pnpm --filter @tupynambalucas-dev/identity-portal-web typecheck
```

---

## 3. Governance & Context

- [Identity Subsystem README](../../README.md)
- [Portal Web Context Router](./AGENTS.md)
- [License](../../../LICENSE): Apache License 2.0

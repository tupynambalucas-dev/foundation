<context-hierarchy>
  <parent src="../../../AGENTS.md" type="global-rules" />
  <parent src="../../AGENTS.md" type="bounded-context-rules" />
  <system-instruction>
    AGENT: You are operating in @tupynambalucas-dev/identity-portal-web (foundation/identity/portal/web). If you have not read "../../../AGENTS.md" and "../../AGENTS.md" in this session, stop now and read them before proceeding. Global and subsystem constraints are mandatory.
  </system-instruction>
</context-hierarchy>

# Identity Portal Web SSG/SPA Agent Context Router (`@tupynambalucas-dev/identity-portal-web`)

Layer-3 context router for `@tupynambalucas-dev/identity-portal-web`, the React 19 + Vite + Tailwind CSS v4 Feature-Sliced Design (FSD) SSG/SPA frontend served as Cloudflare Workers Static Assets on `https://identity-portal.tupynambalucas.dev`.

## Verification Commands (Commands-First)

```bash
# Ensure identity core and app catalog are built first, then compile + prerender SSG HTML routes
pnpm --filter @tupynambalucas-dev/identity-core build
pnpm --filter @tupynambalucas-dev/identity-apps build
pnpm --filter @tupynambalucas-dev/identity-portal-web build

# Typecheck runtime src/ and SSG prerender script
pnpm --filter @tupynambalucas-dev/identity-portal-web typecheck

# Local Vite dev server
pnpm --filter @tupynambalucas-dev/identity-portal-web dev
```

## Architectural Boundaries & Ubiquitous Language

- **Pure FSD Frontend (`src/`)**: Strictly partitioned into `domains/` (catalog state & live status hooks), `features/` (interactive pages & app detail views), and `shared/` (domain-agnostic UI & router).
- **Unidirectional FSD Imports**: `features/` -> `domains/` -> `shared/` (plus `@tupynambalucas-dev/identity-core` and `@tupynambalucas-dev/identity-apps`). NEVER import from `../api/`.
- **Build-Time SSG Prerendering (`scripts/prerender.ts`)**: `pnpm build` runs `tsc -b && vite build && tsx ./scripts/prerender.ts`, emitting static HTML routes (`/`, `/privacy`, `/terms`, `/data-deletion`, `/apps/<slug>`) so crawlers and OAuth/Meta/Discord/Google compliance reviewers receive full HTML without JavaScript execution.
- **Live Status Hydration (`useLiveAppStatus`)**: Hydrates `PORTAL_APPS_CATALOG` from `GET /api/apps/status`, automatically flagging unprovisioned GitHub Apps with a Zero Trust `/api/github/provision?tier=<slug>` action link.
- **Static Assets Output**: Emits `dist/`, bound by `../api/wrangler.jsonc` (`assets.directory: "../web/dist"`), with edge security headers in `public/_headers`.

## Navigation Table (Package Entrypoints)

|  Layer  | Structural Unit                   | Documentation / Source                           | Responsibility                                                                          |
| :-----: | :-------------------------------- | :----------------------------------------------- | :-------------------------------------------------------------------------------------- |
|  **3**  | **Package Docs (`README.md`)**    | [`README.md`](./README.md)                       | FSD layout, SSG prerender pipeline, and route catalog.                                  |
| **Src** | **FSD Application (`src/`)**      | [`src/`](./src/)                                 | React 19 views (`features/`), status hooks (`domains/`), and UI primitives (`shared/`). |
| **SSG** | **Prerender Script (`scripts/`)** | [`scripts/prerender.ts`](./scripts/prerender.ts) | Generates static HTML snapshots for all catalog and compliance routes.                  |

## Operational & Security Guardrails

- MUST NOT add Cloudflare Worker handlers, `@cloudflare/workers-types`, `wrangler`, or secret credentials to `portal/web/`.
- MUST keep `/`, `/privacy`, `/terms`, `/data-deletion`, and `/apps/<slug>` publicly renderable (zero Cloudflare Access gate) for Google Auth Platform, GitHub App, Discord, and Meta App Review compliance crawlers.
- Any new provider (`github`, `github-oauth`, `gcloud`, `discord`, `meta`) added in `identity/core` MUST have its badge/card presentation verified in `portal/web` and prerendered via `scripts/prerender.ts`.

## Required Skills

- **Identity Plugin (`@tupynambalucas-dev/plugin-identity`)**: `identity-portal-dev`.
- **Web Guidance (`modern-web-guidance`)**: Activate before HTML/CSS/React UI or accessibility modifications.

# Machine Identity Architecture & STS Decision (ADR)

**Status**: Accepted (2026-12-17)
**Bounded Context**: `foundation/identity/`

---

## Context

`foundation/identity/` owns the organization's declarative multi-provider application catalog (`apps/{github,gcloud,discord,meta}/`) and the Cloudflare Workers Identity Portal (`identity-portal.tupynambalucas.dev`). Historically, the repository also hosted a standalone Go HTTP daemon (`foundation/identity/broker/`) designed to mint short-lived GitHub App Installation Access Tokens (IATs).

A full cross-repository forensic audit across `org`, `foundation`, `platform`, `agent-mesh`, and `docs` established two key architectural facts:

1. **Bounded Context Fit**: A GitHub App Security Token Service conceptually belongs in `foundation/identity/` (never in `platform/` or `agent-mesh/`).
2. **Runtime & Operational Reality**: The standalone Go daemon had zero active deployments (absent from Kubernetes, Cloudflare, and GHCR), zero CI execution, and zero active callers across all 34 workflows and MCP servers:
   - GitHub Actions workflows mint ephemeral, repository- and permission-downscoped 1h tokens natively via `actions/create-github-app-token`.
   - `foundation/identity/portal/api` mints RS256 App JWTs and scoped IATs natively on Cloudflare Workers via Web Crypto (`src/github/jwt.ts`) with fail-closed Cloudflare Access and Infisical Universal Auth.
   - Local MCP servers (`agent-mesh/mcp/core/github`) resolve credentials in memory via Infisical CLI with strict Tier-2B Separation of Duties isolation.

## Decision

1. **Decommission `foundation/identity/broker/`**: Remove the dormant Go daemon, broken container build, unused MCP broker client code, and `token-broker-operator` skill to eliminate unmaintained security surface and cryptographic duplication.
2. **Standardize Ephemeral Token Issuance**:
   - **CI/CD**: `actions/create-github-app-token` with explicit `repositories` and least-privilege permissions.
   - **Cloudflare Edge**: `foundation/identity/portal/api/src/github/jwt.ts` (Web Crypto RS256) backed by Cloudflare Worker Secrets and Infisical Cloud.
   - **Local Workstations**: Infisical CLI (`infisical run`) injecting short-lived process environment variables with zero disk `.pem` persistence.
3. **Future Evolution Path**: If multi-developer or remote autonomous agent scale later requires an external centralized STS so local MCP processes never hold RSA keys in memory, implement it as a **dedicated, isolated Cloudflare Worker** (`foundation/identity/sts/` -> `sts.tupynambalucas.dev`) reusing Zod policy contracts from `@tupynambalucas-dev/identity-portal-core`, strictly separated from the public portal Worker and protected by Cloudflare Access Service Tokens + GitHub Actions OIDC (`iss` + `aud` + JWKS verification) with mandatory explicit `permissions` ceilings.

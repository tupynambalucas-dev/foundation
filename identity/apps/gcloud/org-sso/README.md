# Google Cloud Organizational SSO & Federation (`tupynambalucas-org-sso`)

Tier-0 organizational Google Cloud identity (`project_id: tupynambalucas-sso`, Project Number `1015678507430`) dedicated to internal `@tupynambalucas.dev` Single Sign-On in Cloudflare Zero Trust Access, keyless Cloud Identity Groups synchronization, and GitHub Actions Workload Identity Federation (OIDC).

---

## 1. Overview & Operational Role

`tupynambalucas-org-sso` isolates Tier-0 identity and federation primitives inside the `foundation` GCP folder (`488236742046`), strictly separated from operational Google Workspace / MCP workloads (`tupynambalucas-workspace`).

Primary consumers and operational use cases:

- **Cloudflare Zero Trust Access (`tupynambalucasdev.cloudflareaccess.com`)**: Authenticates `@tupynambalucas.dev` Cloud Identity Free users via the `Internal` OAuth 2.0 Web Client and resolves Security Groups (`gcp-org-admins@`, `lead-architects@`, `engineering@`, `creative-team@`, etc.) in Access policies.
- **GitOps Directory Reconciliation (`foundation/.github/workflows/sync-identity-groups.yml`)**: Authenticates via GitHub OIDC -> WIF Pool `github-actions` -> `identity-group-sync@tupynambalucas-sso.iam.gserviceaccount.com` (`Groups Administrator`, zero DWD, zero JSON keys).
- **Zero-Cost GCP Landing Zone IaC (`foundation/.github/workflows/gcp-iac.yml`)**: Authenticates `iac-foundation-plan` (read-only PR/drift) and `iac-foundation-apply` (locked to `refs/heads/main`) via the same WIF Pool.

---

## 2. Architecture & Runtime Flow

- **Interactive Human SSO Surface — Internal OAuth 2.0 Web Client**:
  - Client Name: `Cloudflare Access Google Workspace SSO` (`audience: internal`).
  - Authorized JS Origin: `https://tupynambalucasdev.cloudflareaccess.com`.
  - Authorized Redirect URI: `https://tupynambalucasdev.cloudflareaccess.com/cdn-cgi/access/callback`.
  - Requires `Trust internal apps` enabled in Google Admin Console so Cloudflare Access can query Cloud Identity group memberships.
- **Keyless Machine Federation — Workload Identity Pool (`github-actions`)**:
  - Provider: `projects/1015678507430/locations/global/workloadIdentityPools/github-actions/providers/github-oidc`.
  - Attribute Condition: `assertion.repository == 'tupynambalucas-dev/foundation'`.

---

## 3. Identity & Vault Specification

| Property                  | Value                                                                                                  |
| :------------------------ | :----------------------------------------------------------------------------------------------------- |
| **Provider / Scope**      | `gcloud` / `org`                                                                                       |
| **Google Cloud App Name** | `tupynambalucas-org-sso`                                                                               |
| **Client Type**           | `web` (`Internal` audience)                                                                            |
| **GCP Project ID**        | `tupynambalucas-sso` (`1015678507430`)                                                                 |
| **GCP Folder**            | `foundation` (`488236742046`)                                                                          |
| **OAuth Web Client ID**   | `1015678507430-rd5te1og5c2mvk603n12ho77kun29oip.apps.googleusercontent.com`                            |
| **Support Email**         | `support@tupynambalucas.dev`                                                                           |
| **Developer Contact**     | `security@tupynambalucas.dev`                                                                          |
| **Infisical Vault Path**  | `tupynambalucas-org` -> `/gcloud` (`prod`: `GCLOUD_ORG_SSO_CLIENT_ID`, `GCLOUD_ORG_SSO_CLIENT_SECRET`) |
| **Enabled Google APIs**   | `admin`, `cloudidentity`, `iam`, `iamcredentials`, `sts`                                               |
| **Portal Detail Page**    | `https://identity-portal.tupynambalucas.dev/apps/org-sso`                                              |

---

## 4. OAuth Scope & Federation Matrix

| Scope / Capability                                      | Required | Operational Rationale                                                                           |
| :------------------------------------------------------ | :------: | :---------------------------------------------------------------------------------------------- |
| `openid`                                                |  `true`  | OpenID Connect identity verification for internal `@tupynambalucas.dev` accounts.               |
| `email`                                                 |  `true`  | Resolves primary organizational email address for Cloudflare Access policy evaluation.          |
| `profile`                                               |  `true`  | Resolves basic display profile for internal SSO sessions.                                       |
| `https://www.googleapis.com/auth/cloud-identity.groups` | `false`  | Keyless OIDC group reconciliation via `identity-group-sync` (`Groups Administrator`, zero DWD). |

---

## 5. Security Boundaries & Non-Goals

- **Zero External Consumer Access**: Audience is locked to `Internal`; external/personal collaborators authenticate via Cloudflare Access `One-time PIN` or GitHub OAuth under explicit `Include` (`OR`) rules.
- **Zero Static Keys & Zero DWD**: All GitHub Actions workflows authenticate exclusively through short-lived OIDC tokens; no Service Account JSON keys are minted and Domain-Wide Delegation is permanently disabled.
- **Strict Separation from Operational APIs**: Does NOT enable Drive, Docs, Sheets, or `cloudcli.googleapis.com` (isolated in `tupynambalucas-workspace`).

---

## 6. Directory Layout

```text
org-sso/
├── manifest.json       # Unified Zod-validated Google Cloud SSO + portal manifest
├── description.md      # Canonical GFM App description + portal-summary marker
└── README.md           # Technical identity specification
```

---

## 7. Governance & Context

- [Declarative App Catalog](../../README.md)
- [Declarative App Catalog Context Router](../../AGENTS.md)
- [Identity Subsystem Documentation](../../../README.md)
- [Identity Subsystem Context Router](../../../AGENTS.md)
- [App Manifest](./manifest.json)
- [Canonical App Description](./description.md)
- [License](../../../../LICENSE): Apache License 2.0

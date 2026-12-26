# Organizational Directory Sync Identity (`tupynambalucas-org-directory`)

Tier-2C read-only, 100% keyless OIDC GitHub App dedicated exclusively to reconciling `tupynambalucas-dev` GitHub Team memberships into Google Cloud Identity Free Security Groups via `foundation/.github/workflows/sync-identity-groups.yml`.

---

## 1. Overview & Operational Role

`tupynambalucas-org-directory` is the **Directory Sync Plane** identity in the organizational Separation of Duties (SoD) GitHub App model. GitHub's official Workload Federation security guidance recommends isolating permissions into dedicated apps rather than sharing high-privilege organization admin apps across workflows. By decoupling directory reading from Tier-1 `tupynambalucas-org-manager`, even a compromised workflow run on `main` has zero write permissions anywhere in the organization.

Primary consumer:

- **GitHub Teams to Cloud Identity Groups Reconciler**: [`foundation/identity/directory/sync-groups.mjs`](../../../directory/sync-groups.mjs) executed by [`sync-identity-groups.yml`](../../../../.github/workflows/sync-identity-groups.yml) on `main` (`push`, daily `schedule`, and manual `workflow_dispatch`).

---

## 2. Architecture & Runtime Flow

1. **GitHub Actions OIDC Issuance**: When `sync-identity-groups.yml` runs on `main` (never on `pull_request`), GitHub Actions issues a short-lived signed OIDC JWT (`id-token: write`) carrying immutable repository, workflow, branch, and event claims.
2. **Native GitHub App Workload Federation**: `actions/create-github-app-token` exchanges the OIDC JWT against `tupynambalucas-org-directory`'s Workload Federation policy using only the public `vars.DIRECTORY_APP_CLIENT_ID` (no `private-key` secret).
3. **Ephemeral Read-Only Token**: GitHub mints a 1-hour Installation Access Token downscoped strictly to `members: read` (`permission-members: read`), which `sync-groups.mjs` uses to list team members while authenticating to Google Cloud Identity via keyless GCP Workload Identity Federation (`identity-group-sync@tupynambalucas-sso.iam.gserviceaccount.com`).

---

## 3. Identity & Vault Specification

| Property                  | Value                                                                            |
| :------------------------ | :------------------------------------------------------------------------------- |
| **Provider / Scope**      | `github` / `org`                                                                 |
| **GitHub App Name**       | `tupynambalucas-org-directory`                                                   |
| **Tier / Plane**          | Tier 2C — Directory Sync Plane (Keyless OIDC)                                    |
| **Public Installation**   | `false` (mandatory for GitHub App Workload Federation)                           |
| **Private Keys (`.pem`)** | `0` (provisioned without generating any private key)                             |
| **Webhook Endpoint**      | Disabled (`active: false`, `default_events: []`)                                 |
| **CI Configuration**      | Repository variable `DIRECTORY_APP_CLIENT_ID` in `tupynambalucas-dev/foundation` |
| **Infisical Vault Path**  | `/directory` (`DIRECTORY_*` — zero private keys vaulted; OIDC keyless)           |
| **Portal Detail Page**    | `https://identity-portal.tupynambalucas.dev/apps/org-directory`                  |
| **Primary Consumer**      | `foundation/.github/workflows/sync-identity-groups.yml`                          |

---

## 4. Permission & Workload Federation Matrix

Permissions declared in [`app.config.ts`](./app.config.ts) enforce strict read-only access:

| Permission | Access | Operational Rationale                                                             |
| :--------- | :----: | :-------------------------------------------------------------------------------- |
| `members`  | `read` | List organization teams and team members via GitHub REST API for group mirroring. |
| `metadata` | `read` | Mandatory baseline permission for GitHub App installation discovery.              |

- **Subscribed Webhook Events**: None (`[]`).
- **Workload Federation Policy**:
  - **Issuer**: `https://token.actions.githubusercontent.com`
  - **Repository**: `tupynambalucas-dev/foundation`
  - **Workflow file path**: `.github/workflows/sync-identity-groups.yml`
  - **Branch**: `main`
  - **Trigger events (`Selected events`)**: `push`, `schedule`, `workflow_dispatch`

---

## 5. Security Boundaries & Non-Goals

- **Zero Private Keys**: Never generate a `.pem` private key for this app. Provision directly in GitHub Organization Settings (not via Manifest Flow, which auto-generates an undeletable initial PEM key) so zero static signing keys exist.
- **Zero Write Blast Radius**: Strictly forbidden from holding `contents`, `pull_requests`, `administration`, `organization_administration`, or `secrets` permissions.
- **No Untrusted PR Access**: Pull request workflows run unit tests (`node --test`) and never request an installation token from `tupynambalucas-org-directory`.

---

## 6. Directory Layout

```text
org-directory/
├── manifest.json       # Unified Zod-validated GitHub App + portal manifest
├── description.md      # Canonical GFM App description + portal-summary marker
└── README.md           # Technical identity specification
```

---

## 7. Governance & Context

- [Declarative App Catalog](../../README.md)
- [Declarative App Catalog Context Router](../../AGENTS.md)
- [Directory Sync Reconciler](../../../directory/README.md)
- [Identity Subsystem Documentation](../../../README.md)
- [Identity Subsystem Context Router](../../../AGENTS.md)
- [App Manifest](./app.config.ts)
- [Canonical App Description](./description.md)
- [License](../../../../LICENSE): Apache License 2.0

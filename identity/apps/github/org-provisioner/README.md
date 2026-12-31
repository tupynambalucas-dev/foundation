# Organizational Repository Provisioning Identity (`tupynambalucas-org-provisioner`)

Tier-2D, 100% keyless OIDC GitHub App dedicated exclusively to idempotently provisioning and reconciling thin distribution repositories (`tupynambalucas-dev/gh-*`) from `tupynambalucas-dev/foundation`.

---

## 1. Overview & Operational Role

`tupynambalucas-org-provisioner` is the **Repository Provisioning Plane** identity in the organizational Separation of Duties (SoD) GitHub App model. By isolating repository creation and repository-level governance from Tier-1 `tupynambalucas-org-manager`, CI workflows on `main` can scaffold distribution channels for GitHub CLI extensions (`gh-tl`, `gh-ssh`, and future `extensions/gh-*`) without ever touching organization secrets, member RBAC, or executive administration.

Primary consumer:

- **GitHub CLI Extension Provisioner**: `foundation/scripts/provision-gh-extensions.mjs` executed by `foundation/.github/workflows/provision-gh-extensions.yml` on `main` (`workflow_dispatch` and `push` filtered by `extensions/gh-*/go.mod`).

---

## 2. Architecture & Runtime Flow

1. **GitHub Actions OIDC Issuance**: When `provision-gh-extensions.yml` runs on `main` (never on `pull_request`), GitHub Actions issues a short-lived signed OIDC JWT (`id-token: write`) carrying immutable repository, workflow, branch, and event claims.
2. **Native GitHub App Workload Federation**: `actions/create-github-app-token` exchanges the OIDC JWT against `tupynambalucas-org-provisioner`'s Workload Federation policy using only the public repository variable `vars.PROVISIONER_APP_CLIENT_ID` (no `private-key` secret and no extra GitHub Environment required).
3. **Ephemeral Provisioning Token**: GitHub mints a 1-hour Installation Access Token used to create missing `gh-*` repositories, enforce topics (`gh-extension`), synchronize `README.md` and `LICENSE`, set organization custom properties (`tier`, `release_engine`, `visibility_policy`, `criticality`), and enforce `main` branch protection rulesets.

---

## 3. Identity & Vault Specification

| Property                  | Value                                                                              |
| :------------------------ | :--------------------------------------------------------------------------------- |
| **Provider / Scope**      | `github` / `org`                                                                   |
| **GitHub App Name**       | `tupynambalucas-org-provisioner`                                                   |
| **Tier / Plane**          | Tier 2D — Repository Provisioning Plane (Keyless OIDC)                             |
| **Public Installation**   | `false` (mandatory for GitHub App Workload Federation)                             |
| **Private Keys (`.pem`)** | `0` (provisioned directly in GitHub Org Settings without generating a private key) |
| **Webhook Endpoint**      | Disabled (`active: false`, `default_events: []`)                                   |
| **CI Configuration**      | Repository variable `PROVISIONER_APP_CLIENT_ID` in `tupynambalucas-dev/foundation` |
| **Infisical Vault Path**  | `/provisioning` (`PROVISIONER_*` — zero private keys vaulted; OIDC keyless)        |
| **Portal Detail Page**    | `https://identity-portal.tupynambalucas.dev/apps/org-provisioner`                  |
| **Primary Consumer**      | `foundation/.github/workflows/provision-gh-extensions.yml`                         |

---

## 4. Permission & Workload Federation Matrix

Permissions declared in [`app.config.ts`](./app.config.ts) enforce strict least-privilege repository provisioning:

| Permission                     | Access  | Operational Rationale                                                                                  |
| :----------------------------- | :-----: | :----------------------------------------------------------------------------------------------------- |
| `repository_creation`          | `write` | Create thin `gh-*` distribution repositories in `tupynambalucas-dev`.                                  |
| `administration`               | `write` | Configure repository settings (`has_issues: false`), topics (`gh-extension`), and rulesets.            |
| `contents`                     | `write` | Synchronize canonical showcase `README.md` and `LICENSE` files via the GitHub Contents API.            |
| `repository_custom_properties` | `write` | Apply organizational custom properties (`tier`, `release_engine`, `visibility_policy`, `criticality`). |
| `metadata`                     | `read`  | Mandatory baseline permission for GitHub App installation discovery.                                   |

- **Subscribed Webhook Events**: None (`[]`).
- **Workload Federation Policy**:
  - **Issuer**: `https://token.actions.githubusercontent.com`
  - **Repository**: `tupynambalucas-dev/foundation`
  - **Workflow file path**: `.github/workflows/provision-gh-extensions.yml`
  - **Branch**: `main`
  - **Trigger events (`Selected events`)**: `workflow_dispatch`, `push`

---

## 5. Security Boundaries & Non-Goals

- **Zero Private Keys**: Never generate a `.pem` private key for this app. Provision directly in GitHub Organization Settings (not via Manifest Flow, which auto-generates an initial PEM key) so zero static signing keys exist.
- **No Organization Admin Access**: Strictly forbidden from holding `members`, `organization_administration`, `organization_secrets`, `organization_custom_org_roles`, `dependabot_secrets`, `secrets`, `workflows`, or `pull_requests` permissions.
- **No Untrusted PR Access**: Pull request workflows never match the `Branch: main` Workload Federation policy and cannot mint an installation token from `tupynambalucas-org-provisioner`.

---

## 6. Directory Layout

```text
org-provisioner/
├── app.config.ts       # Unified Zod-validated GitHub App + portal manifest
├── description.md      # Canonical GFM App description
└── README.md           # Technical identity specification
```

---

## 7. Governance & Context

- [Declarative App Catalog](../../README.md)
- [Declarative App Catalog Context Router](../../AGENTS.md)
- [Identity Subsystem Documentation](../../../README.md)
- [Identity Subsystem Context Router](../../../AGENTS.md)
- [App Manifest](./app.config.ts)
- [Canonical App Description](./description.md)
- [License](../../../../LICENSE): Apache License 2.0

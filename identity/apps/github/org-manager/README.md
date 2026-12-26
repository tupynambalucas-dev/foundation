# Organizational Governance Operator (`tupynambalucas-org-manager`)

Tier-1 executive machine identity (`App ID: 5648756`, `Bot User ID: 353527435`) governing organization-wide RBAC, functional teams, repository lifecycle, branch and tag protection rulesets, and organizational secrets across `tupynambalucas-dev`.

---

## 1. Overview & Operational Role

`tupynambalucas-org-manager` is the **Administrative Plane** identity in the 4-Tier Separation of Duties (SoD) GitHub App model. It exists so that organization-level mutations (team creation, organization roles, custom properties, repository provisioning, ruleset enforcement, and secret synchronization) execute under an auditable, cryptographically signed machine identity rather than personal admin PATs.

Primary consumers and operational use cases:

- **MCP Governance Plane (`@tupynambalucas-dev/mcp-github-governance`)**: Audits org repositories, teams, rulesets, and installed GitHub Apps across the organization.
- **Organization Provisioning & RBAC Automation**: Creates and reconciles functional teams (`lead-architects`, `core-maintainers`, `security-managers`, `infra-ops`, `core-engineers`) and custom organization roles.
- **Ruleset & Secret Lifecycle**: Configures trunk protection rulesets, release tag immutability rules, custom properties, and scoped organization/repository GitHub Actions secrets and variables.
- **Security Posture Governance**: Audits and remediates Dependabot vulnerability alerts, Code Scanning (CodeQL), and Secret Scanning alerts across the organization.

---

## 2. Architecture & Runtime Flow

1. **Zero-Disk-PEM Provisioning**: Provisioned via the Zero Trust Manifest Flow (`https://identity-portal.tupynambalucas.dev/api/github/provision`), which converts the generated 2048-bit RSA private key to Base64 in memory and writes it directly to Infisical Cloud (`/governance`).
2. **Short-Lived Token Vending**: Runtime callers never hold long-lived credentials. Authorized governance workflows (`actions/create-github-app-token`) and `@tupynambalucas-dev/mcp-github-governance` (backed by Infisical CLI `/governance`) sign an RS256 App JWT and mint down-scoped, 60-minute Installation Access Tokens (IATs).
3. **Outbound-Only Execution**: Webhooks are intentionally disabled (`hook_attributes.active: false`). The app never receives inbound events and operates exclusively on demand.
4. **Cryptographic Attribution**: Actions executed by this app carry GitHub's **Verified** badge attributed to `@tupynambalucas-org-manager[bot]` (`Bot User ID: 353527435`).

---

## 3. Identity & Vault Specification

| Property                     | Value                                                                                                         |
| :--------------------------- | :------------------------------------------------------------------------------------------------------------ |
| **Provider / Scope**         | `github` / `org`                                                                                              |
| **GitHub App Name**          | `tupynambalucas-org-manager`                                                                                  |
| **Tier / Plane**             | Tier 1 — Executive Governance Plane                                                                           |
| **App ID / Installation ID** | `5648756` / `179571234`                                                                                       |
| **Immutable Bot User ID**    | `353527435`                                                                                                   |
| **Public Installation**      | `false` (private to `tupynambalucas-dev`)                                                                     |
| **Webhooks**                 | Disabled (`active: false`)                                                                                    |
| **Infisical Vault Path**     | `/governance` (`ORG_MANAGER_*`)                                                                               |
| **Portal Detail Page**       | `https://identity-portal.tupynambalucas.dev/apps/org-manager`                                                 |
| **Primary Consumers**        | `@tupynambalucas-dev/mcp-github-governance`, `foundation/identity/portal/api`, `.github` governance workflows |

---

## 4. Permission & Event Matrix

All 21 permissions declared in [`app.config.ts`](./app.config.ts) map strictly to the executive Governance Plane (zero code/CI/PR overlap with `org-automation` or `org-guardian`):

| Permission                       | Access  | Operational Rationale                                                                    |
| :------------------------------- | :-----: | :--------------------------------------------------------------------------------------- |
| `actions_variables`              | `write` | Manage repository-scoped GitHub Actions configuration variables.                         |
| `administration`                 | `write` | Provision repositories, configure merge settings, and manage repository-level rulesets.  |
| `dependabot_secrets`             | `write` | Rotate and synchronize repository-scoped Dependabot secrets from Infisical.              |
| `environments`                   | `write` | Configure repository deployment environments, reviewers, and branch protection policies. |
| `members`                        | `write` | Manage organization membership, teams, and team-to-repository RBAC assignments.          |
| `metadata`                       | `read`  | Mandatory baseline permission for repository discovery and governance audits.            |
| `organization_actions_variables` | `write` | Manage organization-wide GitHub Actions configuration variables.                         |
| `organization_administration`    | `write` | Enforce organization-wide rulesets, security policies, and core governance settings.     |
| `organization_custom_org_roles`  | `write` | Assign and manage organization-level roles (`Security Manager`, `Org CI/CD`, etc.).      |
| `organization_custom_properties` | `write` | Define and update organization custom property schemas for repository classification.    |
| `organization_custom_roles`      | `write` | Create and maintain fine-grained custom repository roles.                                |
| `organization_events`            | `read`  | Inspect organization activity events during compliance and drift audits.                 |
| `organization_plan`              | `read`  | Inspect organization plan capabilities and feature availability during audits.           |
| `organization_projects`          | `write` | Manage organization-level Projects boards and governance trackers.                       |
| `organization_secrets`           | `write` | Rotate and synchronize organization-wide Actions secrets from Infisical.                 |
| `repository_creation`            | `write` | Provision new repositories under `tupynambalucas-dev` via standardized governance flows. |
| `repository_custom_properties`   | `write` | Assign custom property values across repositories for dynamic ruleset targeting.         |
| `secret_scanning_alerts`         | `write` | Audit and remediate organization-wide Secret Scanning alerts.                            |
| `secrets`                        | `write` | Manage repository-scoped Actions secrets during onboarding and rotation.                 |
| `security_events`                | `write` | Audit and manage Code Scanning (CodeQL/SARIF) security events across repositories.       |
| `vulnerability_alerts`           | `write` | Audit and manage Dependabot vulnerability alerts across repositories.                    |

- **Subscribed Webhook Events**: None (`default_events: []`).

---

## 5. Security Boundaries & Non-Goals

- **Strict Separation of Duties (SoD)**: `org-manager` does NOT hold `contents: write`, `pull_requests: write`, or `workflows: write`. It cannot author commits, open automated release PRs (delegated to `org-automation`), or submit Pull Request approvals (delegated exclusively to `org-guardian`).
- **Custody Isolation**: Access to `/governance` in Infisical and GitHub Organization Secrets (`.github`, `org`, `foundation`) is restricted to the Organization Owner (`@tupynambalucas-dev`) and `lead-architects`.
- **Zero Local Keys**: Private `.pem` keys MUST NEVER be stored on developer workstations or committed to Git. Key rotation follows the zero-downtime procedure in `secret-rotation-operator`.

---

## 6. Directory Layout

```text
org-manager/
├── app.config.ts       # Unified Zod-validated GitHub App + portal manifest
├── description.md      # Canonical GFM App description + portal-summary marker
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

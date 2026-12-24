# Developer Tooling & Workstation Identity (`tupynambalucas-developer-tools`)

Tier-3 interactive developer enablement GitHub App (`App ID: 5650238`, `Bot User ID: 353560338`) powering passwordless OAuth Device-Flow authentication for developer workstations, internal CLI extensions (`gh-tl`), and local engineering workflows without static Personal Access Tokens.

---

## 1. Overview & Operational Role

`tupynambalucas-developer-tools` is the **Workstation & CLI Plane** identity in the 4-Tier Separation of Duties (SoD) GitHub App model. It eliminates long-lived classic and fine-grained Personal Access Tokens (PATs) from engineer laptops and WSL2 environments by issuing short-lived, human-attributed User Access Tokens (UATs).

Primary consumers and operational use cases:

- **Internal GitHub CLI Extension (`foundation/extensions/gh-tl`)**: Powers `gh tl onboard`, `gh tl verify`, and interactive repository/workspace automation.
- **Workstation Onboarding & Compliance**: Validates local Git configuration, SSH commit signing keys, and multi-repository remote setup.
- **Interactive Developer Workflows**: Supports human-attributed branching, Pull Request authoring, issue triage, and workflow file edits from local terminals and IDE integrations.

---

## 2. Architecture & Runtime Flow

1. **OAuth Device-Flow Authentication**: The CLI initiates RFC 8628 Device Authorization against `https://github.com/login/device` using only the public `Client ID`. No `.pem` private key is generated, bundled, or stored on workstations.
2. **Short-Lived User Access Tokens (UATs)**: Upon browser authorization, GitHub issues an auto-expiring **8-hour User Access Token** paired with automatic refresh token rotation stored in the OS credential manager.
3. **Intersection of Rights Enforcement**: Every API call executes under the strict mathematical intersection of the App's declared scopes and the authenticating engineer's individual GitHub team RBAC (`Effective Rights = App Scopes ∩ User RBAC`). A developer cannot escalate privileges beyond their own team membership.
4. **Human Attribution**: Commits, PRs, and reviews performed through this app are attributed directly to the developer's verified GitHub account (`programmatic_access_type: GitHub App user-to-server token`), preserving full auditability.

---

## 3. Identity & Vault Specification

| Property                     | Value                                                                                   |
| :--------------------------- | :-------------------------------------------------------------------------------------- |
| **Provider / Scope**         | `github` / `dev`                                                                        |
| **GitHub App Name**          | `tupynambalucas-developer-tools`                                                        |
| **Tier / Plane**             | Tier 3 — Developer & Workstation Plane (OAuth Device-Flow)                              |
| **App ID / Installation ID** | `5650238` / `179571180`                                                                 |
| **Immutable Bot User ID**    | `353560338`                                                                             |
| **Public Installation**      | `false` (private to `tupynambalucas-dev`)                                               |
| **Webhooks**                 | Disabled (`active: false`)                                                              |
| **Infisical Vault Path**     | `/workstation` (`DEVELOPER_TOOLS_*` — public Client ID metadata only; zero `.pem` keys) |
| **Portal Detail Page**       | `https://identity-portal.tupynambalucas.dev/apps/developer-tools`                       |
| **Primary Consumers**        | `foundation/extensions/gh-tl`, developer workstations (Windows & WSL2)                  |

---

## 4. Permission & Event Matrix

All 12 permissions declared in [`manifest.json`](./manifest.json) represent the upper ceiling for user-to-server tokens (further constrained by each user's team RBAC):

| Permission            | Access  | Operational Rationale                                                                          |
| :-------------------- | :-----: | :--------------------------------------------------------------------------------------------- |
| `actions`             | `read`  | Inspect GitHub Actions workflow runs and logs from developer workstations.                     |
| `checks`              | `read`  | Inspect CI check run results on feature branches and Pull Requests.                            |
| `contents`            | `write` | Push feature branches and inspect repository files during local development.                   |
| `deployments`         | `read`  | Inspect deployment statuses for preview and staging environments.                              |
| `discussions`         | `write` | Participate in repository Discussions from CLI and developer tooling workflows.                |
| `issues`              | `write` | Create, comment on, and triage engineering issues from CLI workflows.                          |
| `members`             | `read`  | Read organization team membership for local context and onboarding verification.               |
| `metadata`            | `read`  | Mandatory baseline permission for repository discovery.                                        |
| `organization_events` | `read`  | Read organization activity feeds during workstation diagnostics.                               |
| `pull_requests`       | `write` | Open, update, and review Pull Requests from developer workstations.                            |
| `statuses`            | `read`  | Read commit status checks during local pre-merge verification.                                 |
| `workflows`           | `write` | Allow authorized engineers to author and update `.github/workflows/*.yml` on feature branches. |

- **Subscribed Webhook Events**: None (`default_events: []`).

---

## 5. Security Boundaries & Non-Goals

- **Zero Server-Side Private Key**: Unlike Tiers 1, 2A, and 2B, `developer-tools` operates as a public OAuth Device-Flow client with no server-to-server RSA `.pem` key distributed to workstations.
- **Zero Organizational Privilege**: Holds no `administration`, `members`, `organization_administration`, `packages`, or `secrets` scopes. It cannot modify branch rulesets, publish packages, or approve PRs on behalf of the organization.
- **Instant Per-Workstation Revocation**: Compromised workstation sessions can be revoked immediately by the individual user or organization admins without rotating keys for other engineers.
- **Custody**: Co-managed by `lead-architects` and `core-engineers`.

---

## 6. Directory Layout

```text
developer-tools/
├── manifest.json       # Unified Zod-validated GitHub App + portal manifest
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

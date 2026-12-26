# Organizational PR Quality Gate Guardian (`tupynambalucas-org-guardian`)

Tier-2B protection and verification GitHub App (`App ID: 5959745`, `Bot User ID: 362146655`) independently evaluating all 7 Enterprise Quality Gates via Cloudflare Workflows (`identity-portal.tupynambalucas.dev`) and auditing repository security posture across `tupynambalucas-dev`.

---

## 1. Overview & Operational Role

`tupynambalucas-org-guardian` is the **Protection Plane** identity in the 4-Tier Separation of Duties (SoD) GitHub App model. It eliminates routine `--admin` trunk bypasses by acting as an independent, cryptographically verifiable reviewer that formally approves Pull Requests only after every quality, security, and governance invariant is satisfied.

Primary consumers and operational use cases:

- **Durable 7-Gate PR Evaluation (`PrGateEvaluatorWorkflow`)**: Runs inside `foundation/identity/portal/api/` (`tupynambalucas-identity-portal` Cloudflare Worker) whenever GitHub delivers PR or CI completion webhooks.
- **Independent Formal Approvals**: Submits `APPROVE` reviews (satisfying trunk branch protection rulesets) or posts actionable failure diagnostics when any gate fails.
- **Security Posture Auditing**: Provides read-only access to Dependabot vulnerability alerts and Secret Scanning alerts for `@tupynambalucas-dev/mcp-github-governance` and security compliance audits.

---

## 2. Architecture & Runtime Flow

1. **Webhook Ingestion & Verification**: GitHub sends `pull_request`, `pull_request_review`, `check_suite`, and `check_run` events to `https://identity-portal.tupynambalucas.dev/webhooks/github`. The Worker verifies `X-Hub-Signature-256` using constant-time HMAC-SHA256 before enqueuing execution.
2. **Durable 7-Gate Evaluation**: `PrGateEvaluatorWorkflow` mints a single-repository Installation Access Token using `org-guardian`'s RS256 key (vaulted in Cloudflare Worker Secrets and mirrored in Infisical `/protection`) and evaluates 7 sequential gates:
   - **Gate 1 (CI & Checks)**: All required check runs and commit statuses on `head_sha` succeeded.
   - **Gate 2 (Cryptographic Signatures)**: Every commit on the PR carries a verified SSH/GPG signature.
   - **Gate 3 (Immutable RBAC Author Allowlist)**: PR author matches an authorized human User ID (`53620332`) or approved bot User ID (`org-automation` `353557933`, `dependabot[bot]` `49699333`).
   - **Gate 4 (Security Alerts)**: Zero open critical/high blocking security alerts introduced by the PR.
   - **Gate 5 (Conventional Commits & Zero-Emoji)**: PR title and commit subjects conform to Conventional Commits v1.0.0 with zero Unicode emojis.
   - **Gate 6 (Head SHA Idempotency)**: Prevents duplicate reviews on the same `head_sha` and re-evaluates automatically after new commits.
   - **Gate 7 (Bot File Confinement)**: Automated bot PRs (`org-automation`, `dependabot`) may only modify allowlisted release/dependency paths.
3. **Verdict Dispatch**: On 7/7 pass, submits a formal `APPROVE` review under `@tupynambalucas-org-guardian[bot]` (`Bot User ID: 362146655`), unlocking GitHub native Auto-Merge where enabled.

---

## 3. Identity & Vault Specification

| Property                 | Value                                                                                                                    |
| :----------------------- | :----------------------------------------------------------------------------------------------------------------------- |
| **Provider / Scope**     | `github` / `org`                                                                                                         |
| **GitHub App Name**      | `tupynambalucas-org-guardian`                                                                                            |
| **Tier / Plane**         | Tier 2B — Protection Plane                                                                                               |
| **App ID / Bot User ID** | `5959745` / `362146655`                                                                                                  |
| **PR Approver Flag**     | `isPrApprover: true` (`canOpenAutomatedPrs: false`)                                                                      |
| **Public Installation**  | `false` (private to `tupynambalucas-dev`)                                                                                |
| **Webhook Endpoint**     | `https://identity-portal.tupynambalucas.dev/webhooks/github` (`active: true`)                                            |
| **Infisical Vault Path** | `/protection` (`GUARDIAN_*`) + Cloudflare Worker Secrets                                                                 |
| **Portal Detail Page**   | `https://identity-portal.tupynambalucas.dev/apps/org-guardian`                                                           |
| **Primary Consumers**    | `foundation/identity/portal/api`, `@tupynambalucas-dev/mcp-github-governance`, `@tupynambalucas-dev/mcp-github-delivery` |

---

## 4. Permission & Event Matrix

Permissions declared in [`app.config.ts`](./app.config.ts) enforce read-heavy inspection plus review submission:

| Permission             | Access  | Operational Rationale                                                                  |
| :--------------------- | :-----: | :------------------------------------------------------------------------------------- |
| `checks`               | `read`  | Inspect check run and check suite conclusions for Gate 1.                              |
| `contents`             | `write` | Read commit verification payloads and support merge/branch operations when authorized. |
| `issues`               | `write` | Post structured gate diagnostics and compliance comments on PRs.                       |
| `metadata`             | `read`  | Mandatory baseline permission for repository discovery.                                |
| `pull_requests`        | `write` | Submit formal `APPROVE` or `COMMENT` reviews on evaluated PRs.                         |
| `security_events`      | `read`  | Query Code Scanning and Secret Scanning alerts for Gate 4 and security audits.         |
| `statuses`             | `read`  | Verify external commit statuses on `head_sha`.                                         |
| `vulnerability_alerts` | `read`  | Query Dependabot vulnerability alerts during security audits.                          |

- **Subscribed Webhook Events**: `pull_request`, `pull_request_review`, `check_suite`, `check_run` (strictly excluding deprecated `installation` / `installation_repositories` events).

---

## 5. Security Boundaries & Non-Goals

- **Strict Separation of Duties (SoD)**: `org-guardian` NEVER authors feature code, opens release PRs, or publishes packages (owned by `org-automation`), and NEVER modifies org teams, secrets, or rulesets (owned by `org-manager`).
- **Rename-Proof Identity Binding**: All gate checks reference immutable numeric `Bot User IDs` (`362146655`, `353557933`, `49699333`) rather than mutable app slugs.
- **Custody**: Restricted to `security-managers` and `lead-architects` in Infisical Cloud (`/protection`) and Cloudflare Worker Secrets (`tupynambalucas-identity-portal`).

---

## 6. Directory Layout

```text
org-guardian/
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
- [App Manifest](./app.config.ts)
- [Canonical App Description](./description.md)
- [License](../../../../LICENSE): Apache License 2.0

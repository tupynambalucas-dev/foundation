# Organizational CI/CD Delivery Identity (`tupynambalucas-org-automation`)

Tier-2A headless execution and release automation GitHub App (`App ID: 5650100`, `Bot User ID: 353557933`) driving continuous integration, Release Please manifests, `git-cliff` changelogs, Crowdin localization PRs, and GitHub Packages publishing across `tupynambalucas-dev`.

---

## 1. Overview & Operational Role

`tupynambalucas-org-automation` is the **Delivery Plane** identity in the 4-Tier Separation of Duties (SoD) GitHub App model. It replaces default `GITHUB_TOKEN` limitations (which cannot trigger downstream CI workflows on automated PRs or publish cross-repository packages) with a dedicated, auditable release identity.

Primary consumers and operational use cases:

- **Release Orchestration**: Opens and updates Release Please Manifest Mode and `git-cliff` release Pull Requests, creates annotated version tags, and publishes GitHub Releases.
- **Package & Binary Publishing**: Publishes scoped packages (`@tupynambalucas-dev/*`) to GitHub Packages (`npm.pkg.github.com`) with Sigstore/SLSA provenance attestations, and distributes multi-platform `gh-tl` binaries.
- **CI/CD Status & Check Reporting**: Publishes check runs, commit statuses, and deployment records via GitHub Actions and `@tupynambalucas-dev/mcp-github-delivery`.
- **Localization Pipelines**: Automates Crowdin translation synchronization PRs in `tupynambalucas-dev/docs`.

---

## 2. Architecture & Runtime Flow

1. **Ephemeral Runner Minting**: GitHub Actions workflows authenticate via `actions/create-github-app-token` using secrets vaulted in Infisical (`/delivery`), receiving a single-repository, 60-minute Installation Access Token (IAT).
2. **Automated PR Authoring (`canOpenAutomatedPrs: true`)**: Because `manifest.json` marks `canOpenAutomatedPrs: true` and binds immutable `Bot User ID: 353557933`, PRs opened by `org-automation[bot]` trigger CI checks and are eligible for automated evaluation by `org-guardian` under Gate 3 (RBAC) and Gate 7 (bot file confinement).
3. **Outbound-Only Execution**: Webhooks are disabled (`hook_attributes.active: false`). The app is invoked strictly by CI/CD pipelines and delivery MCP servers.
4. **Cryptographic Attribution**: Commits, release tags, and packages carry GitHub's **Verified** badge under `@tupynambalucas-org-automation[bot]`.

---

## 3. Identity & Vault Specification

| Property                   | Value                                                                               |
| :------------------------- | :---------------------------------------------------------------------------------- |
| **Provider / Scope**       | `github` / `org`                                                                    |
| **GitHub App Name**        | `tupynambalucas-org-automation`                                                     |
| **Tier / Plane**           | Tier 2A — Delivery Plane                                                            |
| **App ID / Bot User ID**   | `5650100` / `353557933`                                                             |
| **Automated PR Authoring** | `canOpenAutomatedPrs: true` (`isPrApprover: false`)                                 |
| **Public Installation**    | `false` (private to `tupynambalucas-dev`)                                           |
| **Webhooks**               | Disabled (`active: false`)                                                          |
| **Infisical Vault Path**   | `/delivery` (`AUTOMATION_*`)                                                        |
| **Portal Detail Page**     | `https://identity-portal.tupynambalucas.dev/apps/org-automation`                    |
| **Primary Consumers**      | GitHub Actions release/publish workflows, `@tupynambalucas-dev/mcp-github-delivery` |

---

## 4. Permission & Event Matrix

All 15 permissions declared in [`manifest.json`](./manifest.json) are scoped strictly to repository build, release, and package delivery:

| Permission               | Access  | Operational Rationale                                                         |
| :----------------------- | :-----: | :---------------------------------------------------------------------------- |
| `actions`                | `write` | Dispatch and manage workflow runs and artifact lifecycles.                    |
| `artifact_metadata`      | `write` | Write and manage build artifact metadata for release pipelines.               |
| `attestations`           | `write` | Attach Sigstore/SLSA build provenance attestations to published artifacts.    |
| `checks`                 | `write` | Report granular CI check run annotations and build summaries.                 |
| `contents`               | `write` | Push release commits, update changelogs, and create release tags.             |
| `deployments`            | `write` | Record Cloudflare Workers and environment deployment statuses.                |
| `environments`           | `write` | Deploy to protected release environments during automated delivery pipelines. |
| `issues`                 | `write` | Label and comment on release tracking and automation issues.                  |
| `metadata`               | `read`  | Mandatory baseline permission for repository discovery.                       |
| `packages`               | `write` | Publish versioned packages to GitHub Packages (`npm.pkg.github.com`).         |
| `pull_requests`          | `write` | Open, update, and label automated release and localization PRs.               |
| `secret_scanning_alerts` | `read`  | Inspect Secret Scanning status in CI/delivery pre-flight gates.               |
| `statuses`               | `write` | Publish commit statuses for external build and verification pipelines.        |
| `vulnerability_alerts`   | `read`  | Inspect Dependabot vulnerability alerts during CI/release verification gates. |
| `workflows`              | `write` | Propagate standardized starter workflow templates across repositories.        |

- **Subscribed Webhook Events**: None (`default_events: []`).

---

## 5. Security Boundaries & Non-Goals

- **No Self-Approval (SoD)**: `org-automation` MUST NEVER approve Pull Requests. Independent PR verification and formal `APPROVE` reviews are strictly segregated in Tier-2B `tupynambalucas-org-guardian`.
- **Zero Organization Administration**: Holds no `administration`, `members`, `organization_administration`, or `secrets` scopes; it cannot weaken branch protection rulesets, add team members, or read organization secrets.
- **Bot File Confinement**: Automated PRs opened by `org-automation` are restricted by `org-guardian` Gate 7 to approved release/localization paths (`CHANGELOG.md`, `package.json`, `release-please-manifest.json`, `.release-please-manifest.json`, lockfiles, and locale files).
- **Custody**: Co-managed by `lead-architects` and `infra-ops` via Infisical Cloud (`/delivery`).

---

## 6. Directory Layout

```text
org-automation/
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

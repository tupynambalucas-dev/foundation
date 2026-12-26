# Google Cloud & Workspace Organizational Platform (`tupynambalucas-org-workspace`)

Organizational Google Cloud identity (`project_id: tupynambalucas-workspace`, Project Number `212360580473`) dedicated to headless Machine-to-Machine Google Workspace / AppSheet automation (`agent-mesh` plugins `gwork` and `appsheet`) and official Google Cloud / Workspace MCP operations.

---

## 1. Overview & Operational Role

`tupynambalucas-org-workspace` centralizes internal Google Workspace API integrations (`drive.googleapis.com`, `sheets.googleapis.com`, `docs.googleapis.com`) and MCP operational quotas under the `tupynambalucas-workspace` project inside the `foundation` GCP folder, keeping operational automation strictly isolated from the Tier-0 SSO project (`tupynambalucas-sso`).

Primary consumers and operational use cases:

- **1NF Relational Workbook Synthesis (`@tupynambalucas-dev/mcp-gwork` & `appsheet`)**: Programmatically generates normalized Google Sheets databases with frozen headers and deterministic `UNIQUEID()` primary keys backing Google AppSheet apps.
- **Technical Specification Publishing (`gwork-docs-architect`)**: Converts Markdown architectural blueprints into formatted Google Docs inside designated organizational Drive folders.
- **Official Google MCP Operations Hub (`agent-mesh/gcp`)**: Hosts operational quotas and `roles/mcp.toolUser` bindings for official Google Cloud remote MCP servers (`cloudcli.googleapis.com/mcp`) without touching `tupynambalucas-sso`.

---

## 2. Architecture & Runtime Flow

- **Headless Surface — IAM Service Account**:
  - Dedicated machine identity `org-workspace@tupynambalucas-workspace.iam.gserviceaccount.com` consumed by `agent-mesh/gwork`, `agent-mesh/appsheet`, and `agent-mesh/gcp`.
  - Never commits credentials to Git or workspace files; all runtime credentials are resolved via Infisical Cloud or short-lived OIDC / Service Account impersonation.

---

## 3. Identity & Vault Specification

| Property                  | Value                                                                  |
| :------------------------ | :--------------------------------------------------------------------- |
| **Provider / Scope**      | `gcloud` / `org`                                                       |
| **Google Cloud App Name** | `tupynambalucas-org-workspace`                                         |
| **Client Type**           | `service-account`                                                      |
| **GCP Project ID**        | `tupynambalucas-workspace` (`212360580473`)                            |
| **GCP Folder**            | `foundation` (`488236742046`)                                          |
| **Service Account Email** | `org-workspace@tupynambalucas-workspace.iam.gserviceaccount.com`       |
| **Enabled Google APIs**   | `drive.googleapis.com`, `sheets.googleapis.com`, `docs.googleapis.com` |
| **Authorized Domain**     | `tupynambalucas.dev`                                                   |
| **Portal Detail Page**    | `https://identity-portal.tupynambalucas.dev/apps/org-workspace`        |
| **Primary Consumers**     | `agent-mesh/gwork`, `agent-mesh/appsheet`, `agent-mesh/gcp`            |

---

## 4. OAuth Scope & API Matrix

All 3 scopes declared in [`app.config.ts`](./app.config.ts) follow least privilege for Workspace document and sheet synthesis:

| OAuth Scope                                    | Required | Operational Rationale                                                                             |
| :--------------------------------------------- | :------: | :------------------------------------------------------------------------------------------------ |
| `https://www.googleapis.com/auth/drive.file`   |  `true`  | Scoped management of organizational folders and files created or opened by Workspace automations. |
| `https://www.googleapis.com/auth/spreadsheets` |  `true`  | Read/write access to Google Sheets for 1NF relational AppSheet backend synthesis and updates.     |
| `https://www.googleapis.com/auth/documents`    |  `true`  | Read/write access to Google Docs for formatted technical specification publishing.                |

---

## 5. Security Boundaries & Non-Goals

- **Google API Services User Data Policy (Limited Use)**: Data retrieved through Google APIs is NEVER shared with third parties, sold, or used to train AI/ML models.
- **Scope Confinement**: Does NOT host Cloudflare Access SSO (`tupynambalucas-sso`), Admin SDK Directory, or external consumer OAuth flows; commercial SaaS products and B2B client projects MUST provision isolated GCP projects under `ecosystem/`.
- **Compliance URLs**: Terms of Service (`https://identity-portal.tupynambalucas.dev/terms`) and Privacy Policy (`https://identity-portal.tupynambalucas.dev/privacy`).

---

## 6. Directory Layout

```text
org-workspace/
├── manifest.json       # Unified Zod-validated Google Cloud + portal manifest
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

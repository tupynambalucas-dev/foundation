# Google Cloud & Workspace Organizational Platform (`tupynambalucas-org-workspace`)

Unified organizational Google Cloud identity (`project_id: tupynambalucas-dev-core`) consolidating interactive desktop filesystem synchronization (Rclone + WinFsp on Windows and WSL2) and headless Machine-to-Machine Google Workspace / AppSheet automation (`agent-mesh` plugins `gwork` and `appsheet`).

---

## 1. Overview & Operational Role

`tupynambalucas-org-workspace` centralizes all internal Google Workspace API integrations (`drive.googleapis.com`, `sheets.googleapis.com`, `docs.googleapis.com`) under a single organizational GCP project (`tupynambalucas-dev-core`) and a single Google Auth Platform OAuth consent branding configuration (`tupynambalucas.dev`). Consolidating into one hybrid project prevents GCP project sprawl while maintaining strict isolation between interactive user tokens and machine Service Account credentials.

Primary consumers and operational use cases:

- **Interactive Drive Mounting & Backup (OAuth Desktop Client)**: Mounts authorized Google Drive storage as local virtual drives via Rclone + WinFsp on Windows/WSL2 and runs encrypted incremental backups.
- **1NF Relational Workbook Synthesis (`@tupynambalucas-dev/mcp-gwork` & `appsheet`)**: Programmatically generates normalized Google Sheets databases with frozen headers and deterministic `UNIQUEID()` primary keys backing Google AppSheet apps.
- **Technical Specification Publishing (`gwork-docs-architect`)**: Converts Markdown architectural blueprints into formatted Google Docs inside designated organizational Drive folders.

---

## 2. Architecture & Runtime Flow

`org-workspace` exposes two strictly separated authentication surfaces under the same GCP project:

1. **Interactive Surface — OAuth 2.0 Desktop Client**:
   - Installed Desktop Application (`client_id: 614272183592-tupynambalucas.apps.googleusercontent.com`) using loopback redirect URIs (`http://localhost:53682/`, `http://127.0.0.1:53682/`).
   - Access and refresh tokens are stored exclusively in the local workstation `rclone.conf` file with zero remote token retention on organizational servers.
2. **Headless Surface — IAM Service Account**:
   - Dedicated machine identity `org-workspace@tupynambalucas-dev-core.iam.gserviceaccount.com` consumed by `agent-mesh/gwork` and `agent-mesh/appsheet`.
   - Service Account JSON key is vaulted in Infisical Cloud (`GOOGLE_SERVICE_ACCOUNT_JSON`) and injected in memory at runtime; never committed to Git or saved inside repository workspaces.

---

## 3. Identity & Vault Specification

| Property                    | Value                                                                  |
| :-------------------------- | :--------------------------------------------------------------------- |
| **Provider / Scope**        | `gcloud` / `org`                                                       |
| **Google Cloud App Name**   | `tupynambalucas-org-workspace`                                         |
| **Client Type**             | `hybrid` (OAuth Desktop Client + IAM Service Account)                  |
| **GCP Project ID**          | `tupynambalucas-dev-core`                                              |
| **OAuth Desktop Client ID** | `614272183592-tupynambalucas.apps.googleusercontent.com`               |
| **Loopback Redirect URIs**  | `http://localhost:53682/`, `http://127.0.0.1:53682/`                   |
| **Service Account Email**   | `org-workspace@tupynambalucas-dev-core.iam.gserviceaccount.com`        |
| **Enabled Google APIs**     | `drive.googleapis.com`, `sheets.googleapis.com`, `docs.googleapis.com` |
| **Authorized Domain**       | `tupynambalucas.dev`                                                   |
| **Infisical Vault Secret**  | `GOOGLE_SERVICE_ACCOUNT_JSON` (Service Account only)                   |
| **Portal Detail Page**      | `https://identity-portal.tupynambalucas.dev/apps/org-workspace`        |
| **Primary Consumers**       | Rclone (Windows & WSL2), `agent-mesh/gwork`, `agent-mesh/appsheet`     |

---

## 4. OAuth Scope & API Matrix

All 4 scopes declared in [`manifest.json`](./manifest.json) are required for Drive mounting and Workspace document/sheet synthesis:

| OAuth Scope                                    | Required | Operational Rationale                                                                                      |
| :--------------------------------------------- | :------: | :--------------------------------------------------------------------------------------------------------- |
| `https://www.googleapis.com/auth/drive`        |  `true`  | Full Google Drive access required by Rclone for virtual disk mounting and bidirectional encrypted backups. |
| `https://www.googleapis.com/auth/drive.file`   |  `true`  | Scoped management of organizational folders and files created or opened by Workspace automations.          |
| `https://www.googleapis.com/auth/spreadsheets` |  `true`  | Read/write access to Google Sheets for 1NF relational AppSheet backend synthesis and schema updates.       |
| `https://www.googleapis.com/auth/documents`    |  `true`  | Read/write access to Google Docs for formatted technical specification publishing.                         |

---

## 5. Security Boundaries & Non-Goals

- **Google API Services User Data Policy (Limited Use)**: Data retrieved through Google APIs is NEVER shared with third parties, sold, or used to train AI/ML models.
- **Zero Remote OAuth Token Retention**: Interactive Rclone OAuth tokens stay strictly on the engineer's local workstation (`rclone.conf`).
- **Scope Confinement**: Does NOT enable Gmail, Calendar, Admin SDK Directory, or Cloud Billing scopes; commercial SaaS products and B2B client projects MUST provision isolated GCP projects (`tupynambalucas-<product>`, `client-<client>-prod`) rather than reusing `tupynambalucas-dev-core`.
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
- [App Manifest](./manifest.json)
- [Canonical App Description](./description.md)
- [License](../../../../LICENSE): Apache License 2.0

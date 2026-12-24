<!-- portal-summary: Organizational Google Workspace and MCP operations platform powering 1NF AppSheet, Google Docs/Sheets automation, and scoped Google MCP tools via Service Account. -->

### Google Cloud & Workspace Organizational Platform (`tupynambalucas-org-workspace`)

`tupynambalucas-org-workspace` is the organizational Google Cloud Workspace identity (`tupynambalucas-workspace`) for `tupynambalucas-dev`, powering headless Google Workspace / AppSheet orchestration (`agent-mesh` plugins `gwork`, `appsheet`, and `gcp`) under the `foundation` GCP folder.

#### Core Responsibilities

- **1NF Relational Workbook Synthesis**: Generates normalized Google Sheets databases with frozen headers and deterministic `UNIQUEID()` primary keys for Google AppSheet.
- **Technical Specification Publishing**: Converts Markdown architecture blueprints into formatted Google Docs inside designated organizational Drive folders.
- **Official Google MCP Operations Hub**: Serves as the dedicated operational project for official Google Cloud and Workspace MCP tooling, strictly isolated from Tier-0 SSO (`tupynambalucas-sso`).

#### Custody & Security Architecture

- **Machine-to-Machine Service Account**: Dedicated `org-workspace@tupynambalucas-workspace.iam.gserviceaccount.com` managed under zero-leak secret hygiene.
- **Strict Separation from Tier-0 SSO**: Keeps Workspace and MCP operational quotas completely isolated from `tupynambalucas-sso` (Cloudflare Access Internal IdP and WIF OIDC).
- **Compliance**: Adheres strictly to the Google API Services User Data Policy (Limited Use), with zero third-party sharing or AI model training.

> [!NOTE]
> Hosted under the organizational GCP project `tupynambalucas-workspace` (`212360580473`) inside the `foundation` folder with verified domain `tupynambalucas.dev` and canonical portal compliance pages on `https://identity-portal.tupynambalucas.dev`.

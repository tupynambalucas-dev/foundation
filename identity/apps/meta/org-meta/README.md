# Corporate Meta Business Application (`tupynambalucas-org-meta`)

Declarative Single Source of Truth (SSOT) specification for the corporate Meta Graph API `v21.0` Business Application powering outbound WhatsApp Business Cloud API HSM templates and Instagram Business editorial publishing for `tupynambalucas.dev`.

---

## 1. Overview & Operational Role

`tupynambalucas-org-meta` is the **Tenant Zero** corporate Meta identity for `tupynambalucas-dev`. It provides strictly scoped outbound communication and editorial publishing capabilities for the organization itself, cleanly separated from multi-tenant customer-facing commercial SaaS products.

Primary consumers and operational use cases:

- **Edge Webhook & Dispatch Runtime (`platform/communications/meta` -> `https://meta.tupynambalucas.dev`)**: Receives Meta Graph API delivery/read status webhooks (`X-Hub-Signature-256`) and dispatches approved WhatsApp HSM templates and Instagram editorial containers.
- **MCP Operator Plane (`@tupynambalucas-dev/mcp-meta` in `agent-mesh/mcp/servers/meta`)**: Inspects token health (`meta_debug_token`), audits webhook subscriptions, manages WhatsApp phone numbers and HSM templates, and orchestrates Instagram Business media container creation and publication.

---

## 2. Architecture & Runtime Flow

1. **System User Authentication**: Headless API calls to `https://graph.facebook.com/v21.0/` authenticate with a least-privilege Meta Business Manager System User token (`META_SYSTEM_USER_TOKEN`) vaulted in Infisical Cloud (`/communications/meta`) and Cloudflare Worker Secrets (`tupynambalucas-communications-meta`), rotated on a 180-day cycle.
2. **Cryptographic Inbound Webhook Verification**:
   - `GET /api/webhooks/meta`: Validates Meta's subscription challenge (`hub.verify_token` against `META_WEBHOOK_VERIFY_TOKEN`).
   - `POST /api/webhooks/meta`: Verifies `X-Hub-Signature-256` using constant-time HMAC-SHA256 over the raw request body with `META_APP_SECRET` before processing delivery receipts or template status updates.
3. **Outbound-Only Channel Flows**:
   - **WhatsApp Business**: Manages approved HSM templates and dispatches transactional/announcement templates (`POST /{phone-number-id}/messages`).
   - **Instagram Business**: Two-step editorial pipeline (`POST /{ig-user-id}/media` -> poll container status -> `POST /{ig-user-id}/media_publish`).

---

## 3. Identity & Vault Specification

| Property                 | Value                                                                                                                                        |
| :----------------------- | :------------------------------------------------------------------------------------------------------------------------------------------- |
| **Provider / Scope**     | `meta` / `org`                                                                                                                               |
| **Meta App Name**        | `tupynambalucas-org-meta`                                                                                                                    |
| **Tier / Plane**         | Meta Business App (Tenant Zero Corporate Communications)                                                                                     |
| **Graph API Version**    | `v21.0`                                                                                                                                      |
| **Enabled Products**     | `whatsapp` (Cloud API), `instagram` (Business Graph API)                                                                                     |
| **Webhook Callback URL** | `https://meta.tupynambalucas.dev/api/webhooks/meta` (`X-Hub-Signature-256`)                                                                  |
| **Infisical Vault Path** | `Platform Infrastructure` -> `/communications/meta` (`ORG_META_*`, `META_SYSTEM_USER_TOKEN`, `META_APP_SECRET`, `META_WEBHOOK_VERIFY_TOKEN`) |
| **Portal Detail Page**   | `https://identity-portal.tupynambalucas.dev/apps/org-meta`                                                                                   |
| **Compliance URLs**      | `https://identity-portal.tupynambalucas.dev/{terms,privacy,data-deletion}`                                                                   |
| **Primary Consumers**    | `platform/communications/meta`, `@tupynambalucas-dev/mcp-meta`                                                                               |

---

## 4. Allowed vs. Forbidden Permissions Matrix

Permissions declared in [`app.config.ts`](./app.config.ts) enforce strict least privilege for outbound HSM and editorial publishing:

| Permission                           |    Status     | Operational Rationale                                                                    |
| :----------------------------------- | :-----------: | :--------------------------------------------------------------------------------------- |
| `whatsapp_business_management`       |  **Allowed**  | List phone numbers, create/delete HSM templates, and inspect WABA status.                |
| `whatsapp_business_messaging`        |  **Allowed**  | Dispatch approved outbound WhatsApp HSM transactional and announcement templates.        |
| `instagram_basic`                    |  **Allowed**  | Read linked Instagram Business account profile and published media catalog.              |
| `instagram_content_publish`          |  **Allowed**  | Create media containers and publish approved editorial posts/carousels.                  |
| `pages_show_list`                    |  **Allowed**  | Resolve the linked Facebook Page backing the Instagram Business account.                 |
| `pages_read_engagement`              |  **Allowed**  | Inspect post engagement metrics and publishing health.                                   |
| `instagram_manage_messages`          | **Forbidden** | Bidirectional 1:1 DM support is strictly isolated in `ecosystem/commercial/omnichannel`. |
| `ads_management`, `pages_manage_ads` | **Forbidden** | Paid advertising and ad-account spend are out of scope for communications automation.    |
| `business_management`                | **Forbidden** | Prevents over-privileged mutations across Business Manager assets and billing.           |

---

## 5. Security Boundaries & Non-Goals

- **Strict Tenant Zero Boundary**: `org-meta` is NOT a multi-tenant customer inbox. Bidirectional 1:1 conversational support, customer CRM pipelines, and tenant-scoped Meta OAuth flows run exclusively inside `ecosystem/commercial/omnichannel` under dedicated `saas-` Meta applications.
- **Mandatory Webhook Signature Check**: Inbound webhook payloads MUST fail closed (`401 Unauthorized`) whenever `X-Hub-Signature-256` verification fails.
- **Compliance & Data Deletion**: Exposes dedicated Terms of Service, Privacy Policy, and Meta-mandated User Data Deletion callback (`https://identity-portal.tupynambalucas.dev/data-deletion`).

---

## 6. Directory Layout

```text
org-meta/
├── manifest.json       # Unified Zod-validated Meta Business App + portal manifest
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

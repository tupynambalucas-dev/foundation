# Meta Business Application (`tupynambalucas-org-meta`)

Declarative Single Source of Truth (SSOT) specification for the corporate Meta Graph API v21+ application powering outbound WhatsApp HSM dispatch and Instagram Business editorial publishing on `tupynambalucas.dev`.

---

## 1. Identity & Security Contract

| Field                    | Value                                                                       |
| :----------------------- | :-------------------------------------------------------------------------- |
| **Provider**             | `meta` (Graph API `v21.0`)                                                  |
| **Slug**                 | `org-meta`                                                                  |
| **Runtime Consumer**     | `platform/communications/meta` (`https://meta.tupynambalucas.dev`)          |
| **MCP Consumer**         | `agent-mesh/mcp/servers/meta` (`@tupynambalucas-dev/mcp-meta`)              |
| **Webhook Callback**     | `https://meta.tupynambalucas.dev/api/webhooks/meta` (`X-Hub-Signature-256`) |
| **Infisical Vault Path** | `Platform Infrastructure` -> `/communications/meta`                         |
| **Compliance URLs**      | `https://identity-portal.tupynambalucas.dev/{terms,privacy,data-deletion}`  |

---

## 2. Allowed vs. Forbidden Permissions

- **Allowed (6)**: `whatsapp_business_management`, `whatsapp_business_messaging`, `instagram_basic`, `instagram_content_publish`, `pages_show_list`, `pages_read_engagement`.
- **Forbidden**: `ads_management`, `pages_manage_ads`, `business_management`, `instagram_manage_messages`.

---

## 3. Navigation

- [manifest.json](./manifest.json): Canonical Zod-validated app specification.
- [description.md](./description.md): Portal catalog summary and prose description.
- [Identity Subsystem](../../../AGENTS.md): Parent Layer-2 context router.

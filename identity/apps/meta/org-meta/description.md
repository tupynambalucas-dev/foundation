<!-- portal-summary: Corporate Meta Graph API v21+ application governing outbound WhatsApp Business HSM templates and Instagram Business editorial publishing for tupynambalucas.dev. -->

### `tupynambalucas-org-meta` — Corporate Meta Communications Identity

Sovereign Meta Business Application identity for `tupynambalucas.dev`, backing the Edge runtime `tupynambalucas-communications-meta` (`meta.tupynambalucas.dev`) and `@tupynambalucas-dev/mcp-meta`.

#### Architectural Scope

- **WhatsApp Business Cloud API (Outbound HSM)**: Template management (`whatsapp_business_management`) and approved transactional/announcement HSM dispatch (`whatsapp_business_messaging`).
- **Instagram Business (Editorial)**: Account inspection (`instagram_basic`, `pages_show_list`, `pages_read_engagement`) and editorial publishing (`instagram_content_publish`).
- **Strict Tenant Zero Exclusion**: Does NOT request `instagram_manage_messages`, `ads_management`, `pages_manage_ads`, or `business_management`. Bidirectional 1:1 customer messaging stays isolated in `ecosystem/commercial/omnichannel`.

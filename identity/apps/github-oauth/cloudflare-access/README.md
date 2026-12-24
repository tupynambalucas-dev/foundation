# Cloudflare Access (GitHub SSO) OAuth App

Declarative SSOT specification for the organization-owned GitHub OAuth App backing Cloudflare Zero Trust Access (`tupynambalucasdev.cloudflareaccess.com`).

## Metadata

| Property              | Value                                                                         |
| :-------------------- | :---------------------------------------------------------------------------- |
| **Provider**          | `github-oauth`                                                                |
| **Provisioning Mode** | `manual-ui` (GitHub OAuth Apps have no Manifest Flow or creation API)         |
| **Audit Mode**        | `cloudflare-access-idp` (Read-only drift audit against Cloudflare Access IdP) |
| **Client ID**         | `Ov23liyVlU5e8jsIupNG`                                                        |
| **Cloudflare IdP ID** | `55ba3ead-778e-4f9a-a32a-3366083f39b5`                                        |
| **Homepage URL**      | `https://identity-portal.tupynambalucas.dev/apps/cloudflare-access`           |
| **Callback URL**      | `https://tupynambalucasdev.cloudflareaccess.com/cdn-cgi/access/callback`      |
| **Scopes**            | `read:org`, `read:user`, `user:email`                                         |
| **Device Flow**       | Disabled (`false`)                                                            |

<!-- portal-summary: Tier-0 Google Cloud Identity & SSO project hosting the Internal OAuth 2.0 Web Client for Cloudflare Access and keyless GitHub Actions Workload Identity Federation. -->

### Google Cloud Organizational SSO & Federation (`tupynambalucas-org-sso`)

`tupynambalucas-org-sso` is the Tier-0 organizational identity project (`tupynambalucas-sso`) for `tupynambalucas-dev`, isolating internal `@tupynambalucas.dev` Single Sign-On, Cloud Identity group synchronization, and keyless GitHub Actions OIDC federation inside the `foundation` GCP folder.

#### Core Responsibilities

- **Internal Google Workspace IdP**: Serves the `Internal`-audience OAuth 2.0 Web Client (`Cloudflare Access Google Workspace SSO`) consumed by Cloudflare Zero Trust Access to authenticate `@tupynambalucas.dev` users and evaluate Cloud Identity Security Groups.
- **Keyless Group Reconciliation**: Hosts `identity-group-sync@tupynambalucas-sso.iam.gserviceaccount.com` with native `Groups Administrator` assignment (zero JSON keys, zero Domain-Wide Delegation) to mirror organizational GitHub Teams into Cloud Identity Groups.
- **Workload Identity Federation (WIF)**: Operates the `github-actions` WIF Pool and `github-oidc` Provider for both GitOps directory sync and zero-cost OpenTofu GCP Landing Zone governance (`iac-foundation-plan` and `iac-foundation-apply`).

#### Custody & Security Architecture

- **Secret Custody**: The OAuth 2.0 Web Client credentials (`GCLOUD_ORG_SSO_CLIENT_ID`, `GCLOUD_ORG_SSO_CLIENT_SECRET`) are stored exclusively in Infisical Cloud (`tupynambalucas-org` -> `/gcloud`, `prod`) and consumed by Cloudflare Zero Trust Access.
- **Minimal Attack Surface**: Keeps Workspace/MCP operational APIs (`drive`, `docs`, `sheets`, `cloudcli`) completely isolated in `tupynambalucas-workspace`.
- **Internal Audience Lock**: Google Auth Platform enforces `@tupynambalucas.dev` domain membership at the identity boundary without external consumer verification or 7-day token expiration.

> [!NOTE]
> Hosted under the organizational GCP project `tupynambalucas-sso` (`1015678507430`) inside the `foundation` folder (`488236742046`) with verified domain `tupynambalucas.dev` and support contact `support@tupynambalucas.dev`.

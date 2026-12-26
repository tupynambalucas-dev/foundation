<!-- portal-summary: Keyless OIDC directory sync plane (Tier 2C). Holds strictly read-only organization members access with zero private keys to reconcile GitHub Teams into Google Cloud Identity Groups. -->

### Keyless OIDC Directory Sync Identity (Read-Only Organization Teams)

`tupynambalucas-org-directory` is the Tier-2C read-only directory synchronization identity for `tupynambalucas-dev`, dedicated exclusively to reading organizational GitHub Team memberships for reconciliation into Google Cloud Identity Free Security Groups (`identity/directory/sync-groups.mjs`).

#### Core Responsibilities

- **Read-Only Team Membership Discovery**: Queries `GET /orgs/tupynambalucas-dev/teams/{slug}/members` so `foundation/.github/workflows/sync-identity-groups.yml` can mirror GitHub Teams into Cloud Identity Groups.
- **Zero-Write Blast Radius**: Isolated completely from Tier-1 executive administration (`org-manager`), Tier-2A CI/CD authoring (`org-automation`), and Tier-2B PR approvals (`org-guardian`).

#### Custody & Security Architecture

- **Authentication**: 100% keyless native GitHub App Workload Federation (OIDC) via `actions/create-github-app-token` (`client-id` only, no `private-key`).
- **Zero Private Keys**: Provisioned directly as a private organization GitHub App without generating any RSA `.pem` key pair, eliminating static credential leakage and key rotation overhead.
- **Trust Policy Confinement**: Restricted by a GitHub Workload Federation policy exclusively to `tupynambalucas-dev/foundation`, workflow `.github/workflows/sync-identity-groups.yml`, branch `main`, and trigger events `push`, `schedule`, and `workflow_dispatch`.
- **Webhooks**: Disabled (`active: false`, `default_events: []`).

> [!NOTE]
> This identity has zero write permissions on any repository or organization resource and holds zero private keys. Only its non-secret Client ID is exposed as the `DIRECTORY_APP_CLIENT_ID` repository variable in `foundation`.

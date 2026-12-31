### Keyless OIDC Repository Provisioning Identity (Distribution Repos)

`tupynambalucas-org-provisioner` is the Tier-2D repository provisioning identity for `tupynambalucas-dev`, dedicated exclusively to idempotently creating and reconciling thin distribution repositories (such as `gh-tl`, `gh-ssh`, and future `gh-*` GitHub CLI extensions) from `tupynambalucas-dev/foundation`.

#### Core Responsibilities

- **Idempotent Distribution Repository Provisioning**: Creates missing `gh-*` repositories in `tupynambalucas-dev` and ensures canonical topics (`gh-extension`), showcase `README.md` and `LICENSE` files, organization custom properties (`tier`, `release_engine`, `visibility_policy`, `criticality`), and `main` branch protection rulesets.
- **Strict Separation of Duties (SoD)**: Decouples repository provisioning from Tier-1 executive administration (`org-manager`), Tier-2A release delivery (`org-automation`), and Tier-2B PR approvals (`org-guardian`).

#### Custody & Security Architecture

- **Authentication**: 100% keyless native GitHub App Workload Federation (OIDC) via `actions/create-github-app-token` (`client-id` only, no `private-key`).
- **Zero Private Keys**: Provisioned directly in GitHub Organization Settings (not via Manifest Flow) without generating any RSA `.pem` key pair, eliminating static credential leakage and key rotation overhead.
- **Trust Policy Confinement**: Restricted by a GitHub Workload Federation policy exclusively to `tupynambalucas-dev/foundation`, workflow `.github/workflows/provision-gh-extensions.yml`, branch `main`, and trigger events `workflow_dispatch` and `push`.
- **Webhooks**: Disabled (`active: false`, `default_events: []`).

> [!NOTE]
> This identity has zero access to organization members, RBAC roles, or organization secrets and holds zero private keys. Only its non-secret Client ID is exposed as the `PROVISIONER_APP_CLIENT_ID` repository variable in `foundation`.

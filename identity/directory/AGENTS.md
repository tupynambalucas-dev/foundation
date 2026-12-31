<context-hierarchy>
  <parent src="../../AGENTS.md" type="global-rules" />
  <parent src="../AGENTS.md" type="bounded-context-rules" />
</context-hierarchy>

# Identity Directory Reconciler Agent Context Router (`foundation/identity/directory`)

Layer-3 context router for the declarative GitOps reconciler syncing GitHub Teams (`tupynambalucas-dev`) to Cloud Identity Free Groups (`tupynambalucas.dev`) via keyless OIDC.

## Verification Commands (Commands-First)

```bash
node --test identity/directory/sync-groups.test.mjs
```

## Architectural Boundaries & Ubiquitous Language

- **Declarative SSOT**: [`mapping.yaml`](./mapping.yaml) defines `syncedTeams`, `githubToCloudIdentity`, `staticMembers`, `protectedAccounts`, and `protectedTier0Groups`.
- **Zero-Dependency Node ESM**: [`sync-groups.mjs`](./sync-groups.mjs) uses native Node 22 `fetch` and `node:test` with zero external npm dependencies.
- **Dual Keyless OIDC**: Executed by [`.github/workflows/sync-identity-groups.yml`](../../.github/workflows/sync-identity-groups.yml) using native GitHub App Workload Federation (`permission-members: read` via `actions/create-github-app-token@v3.5.0`) and GCP WIF (`identity-group-sync@tupynambalucas-sso.iam.gserviceaccount.com` with `Groups Administrator`, zero DWD).

## Navigation Table (Package Entrypoints)

|  Layer   | Structural Unit                | Documentation / Source                           | Responsibility                                                             |
| :------: | :----------------------------- | :----------------------------------------------- | :------------------------------------------------------------------------- |
|  **3**   | **Package Docs (`README.md`)** | [`README.md`](./README.md)                       | Architecture, safety invariants, and manual dry-run instructions.          |
| **SSOT** | **Directory Mapping**          | [`mapping.yaml`](./mapping.yaml)                 | Authoritative GitHub Team -> Cloud Identity Group mapping and protections. |
| **Src**  | **Reconciler Engine**          | [`sync-groups.mjs`](./sync-groups.mjs)           | Idempotent diff engine (`--dry-run` default, `--apply` explicit).          |
| **Test** | **Unit Test Suite**            | [`sync-groups.test.mjs`](./sync-groups.test.mjs) | Tier-0 protection, anti-lockout, and empty-set circuit breaker tests.      |

## Operational & Security Guardrails

- NEVER add Tier-0 IAM groups (`gcp-org-admins@`, `gcp-billing-admins@`) to `syncedTeams`; they MUST stay in `protectedTier0Groups`.
- NEVER remove `admin@tupynambalucas.dev` or `tupynamba@tupynambalucas.dev` from `protectedAccounts` (anti-lockout invariant).
- NEVER trigger live `--apply` or mint `org-directory` OIDC tokens on `pull_request` events.

## Required Skills

- **Google Workspace & Identity**: `google-admin-directory-auditor`, `google-admin-groups-operator`, `ci-workflow-architect`, `router-architect`, `readme-architect`.

<context-hierarchy>
  <parent src="../../AGENTS.md" type="global-rules" />
  <parent src="../AGENTS.md" type="bounded-context-rules" />
</context-hierarchy>

# GCP Landing Zone IaC Agent Context Router (`foundation/infra/gcp`)

Layer-3 context router for the OpenTofu GCP Organization Landing Zone (`530268058180` / `tupynambalucas.dev`), managing DDD folders, core projects, group IAM bindings, and keyless GitHub Actions WIF.

## Verification Commands (Commands-First)

```bash
cd infra/gcp && tofu fmt -check -diff -recursive && tofu init -backend=false -input=false && tofu validate
```

## Architectural Boundaries & Ubiquitous Language

- **Declarative Adoption**: Existing GCP resources bootstrapped via `gcloud` are adopted zero-downtime via `import` blocks in [`imports.tf`](./imports.tf).
- **Group-Only IAM**: All organizational IAM roles bind to Cloud Identity Security Groups (`gcp-org-admins@`, `gcp-billing-admins@`, `gcp-security-auditors@`, `gcp-developers@`) or dedicated OIDC Service Accounts — never individual user accounts.
- **Immutable WIF Claims**: [`wif.tf`](./wif.tf) locks `github-oidc` to numeric `repository_owner_id` (`332373852`) and `repository_id` (`1441056568`), and locks `iac-foundation-apply` to `gcp-iac.yml@refs/heads/main`.

## Navigation Table (Package Entrypoints)

|  Layer  | Structural Unit                | Documentation / Source         | Responsibility                                                                 |
| :-----: | :----------------------------- | :----------------------------- | :----------------------------------------------------------------------------- |
|  **3**  | **Package Docs (`README.md`)** | [`README.md`](./README.md)     | State backend, CI workflow, and resource inventory.                            |
| **Cfg** | **Providers & R2 Backend**     | [`versions.tf`](./versions.tf) | OpenTofu `>= 1.10.0`, `hashicorp/google`, and Cloudflare R2 S3 backend.        |
| **IAM** | **WIF & Service Accounts**     | [`wif.tf`](./wif.tf)           | Keyless OIDC pool/provider and `identity-group-sync` / `iac-foundation-*` SAs. |
| **IAM** | **Org & Folder Bindings**      | [`iam.tf`](./iam.tf)           | Group-based IAM bindings and `sandbox` developer access.                       |

## Operational & Security Guardrails

- NEVER create static Service Account JSON keys (`google_service_account_key` is forbidden).
- ALWAYS keep `depends_on = [google_iam_workload_identity_pool_provider.github_oidc]` on WIF SA bindings so attribute mapping updates precede binding migrations.
- ALWAYS run `tofu fmt -recursive` before committing HCL changes.

## Required Skills

- **GCP & Governance**: `gcp-hierarchy-architect`, `gcp-iam-auditor`, `gcp-ops-operator`, `ci-workflow-architect`, `router-architect`, `readme-architect`.

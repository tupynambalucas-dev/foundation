# GCP Landing Zone OpenTofu (`foundation/infra/gcp`)

Layer-3 OpenTofu IaC root governing the Google Cloud Organization (`530268058180`, `tupynambalucas.dev`), 7 DDD folders, core projects (`tupynambalucas-sso`, `tupynambalucas-workspace`), group IAM bindings, and keyless GitHub Actions Workload Identity Federation.

---

## 1. Overview & Responsibilities

- **Zero-Cost Governance**: Uses OpenTofu (`>= 1.10.0`) with Cloudflare R2 (`tupynambalucas-iac-state`) native S3 lockfile state (`use_lockfile = true`), requiring zero GCP billing for state management.
- **Zero Static Keys**: Authenticates exclusively via GitHub Actions OIDC (`google-github-actions/auth@v2`) using dedicated read-only (`iac-foundation-plan`) and main-only (`iac-foundation-apply`) Service Accounts.

---

## 2. Structure & Exports

| File                             | Responsibility                                                                                                                          |
| :------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------- |
| [`versions.tf`](./versions.tf)   | OpenTofu version constraint, Google providers, and Cloudflare R2 S3 backend.                                                            |
| [`variables.tf`](./variables.tf) | Organization ID, Cloud Identity domain/customer ID, and immutable GitHub owner/repo IDs.                                                |
| [`folders.tf`](./folders.tf)     | 7 DDD folders (`foundation`, `platform`, `ecosystem/{commercial,clients,internal-oss}`, `sandbox`).                                     |
| [`projects.tf`](./projects.tf)   | Core projects (`tupynambalucas-sso`, `tupynambalucas-workspace`) under `foundation`.                                                    |
| [`iam.tf`](./iam.tf)             | Group-based Organization & Folder IAM bindings (`gcp-org-admins@`, `gcp-billing-admins@`, `gcp-security-auditors@`, `gcp-developers@`). |
| [`wif.tf`](./wif.tf)             | GitHub Actions OIDC pool/provider (immutable numeric claims) and workload Service Accounts.                                             |
| [`imports.tf`](./imports.tf)     | Declarative `import` blocks adopting bootstrapped resources zero-downtime.                                                              |

---

## 3. Configuration & Usage

Required GitHub Actions Repository Secrets on `tupynambalucas-dev/foundation` for live `tofu plan` / `tofu apply` in [`.github/workflows/gcp-iac.yml`](../../.github/workflows/gcp-iac.yml):

- `R2_STATE_ENDPOINT`: Cloudflare R2 S3 endpoint (`https://<account-id>.r2.cloudflarestorage.com`)
- `R2_STATE_ACCESS_KEY_ID`: Scoped R2 API token Access Key ID (`tupynambalucas-iac-state` only)
- `R2_STATE_SECRET_ACCESS_KEY`: Scoped R2 API token Secret Access Key

---

## 4. Development & Verification

```bash
cd infra/gcp
tofu fmt -check -diff -recursive
tofu init -backend=false -input=false
tofu validate
```

- [Parent Infra README](../README.md)
- [GCP IaC Context Router](./AGENTS.md)

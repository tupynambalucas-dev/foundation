<context-hierarchy>
  <parent src="../AGENTS.md" type="global-rules" />
</context-hierarchy>

# Cloud Infrastructure IaC Bounded Context Agent Context Router

Layer-2 context router for `foundation/infra/`, governing zero-cost, keyless declarative cloud landing zones managed via OpenTofu.

## Verification Commands (Commands-First)

```bash
cd infra/gcp && tofu fmt -check -diff -recursive && tofu init -backend=false -input=false && tofu validate
```

## Architectural Boundaries & Ubiquitous Language

- **Zero-Cost Remote State**: OpenTofu state resides in Cloudflare R2 (`tupynambalucas-iac-state`) using native S3 object lockfiles (`use_lockfile = true`), with zero DynamoDB or GCP billing required.
- **Keyless OIDC Execution**: CI authenticates via Google Cloud Workload Identity Federation (`tupynambalucas-sso`) — `iac-foundation-plan` (read-only) on PRs and `iac-foundation-apply` (locked to `gcp-iac.yml@refs/heads/main`) on `main`.

## Navigation Table (Layer 3 Sovereign Units)

| Layer | Structural Unit               | Context Router                     | Documentation                      | Responsibility                                                              |
| :---: | :---------------------------- | :--------------------------------- | :--------------------------------- | :-------------------------------------------------------------------------- |
| **3** | **GCP Landing Zone (`gcp/`)** | [`gcp/AGENTS.md`](./gcp/AGENTS.md) | [`gcp/README.md`](./gcp/README.md) | OpenTofu declarative GCP Org folders, projects, IAM bindings, and WIF OIDC. |

## Operational & Security Guardrails

- NEVER commit `.tfstate`, `.tfvars` with secrets, or Service Account JSON keys.
- NEVER weaken `attribute_condition` in `gcp/wif.tf` to mutable repository names; keep immutable numeric `repository_owner_id` and `repository_id`.

## Architectural Plans & Dual-Storage Matrix

- Active plans reside under `../.agents/plans/{pending,backlog,completed,superseded}/` in `pt-BR` and stay mirrored in Dual-Storage.

## Required Skills

- **GCP & Governance**: `gcp-hierarchy-architect`, `gcp-iam-auditor`, `gcp-ops-operator`, `router-architect`, `ci-workflow-architect`, `readme-architect`.

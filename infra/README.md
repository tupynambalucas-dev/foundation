# Cloud Infrastructure IaC (`foundation/infra`)

Layer-2 bounded context governing declarative, zero-cost cloud landing zones for `tupynambalucas-dev` using OpenTofu, Cloudflare R2 state storage, and keyless OIDC authentication.

---

## 1. Overview & Responsibilities

`foundation/infra/` codifies organizational cloud hierarchy, IAM group bindings, and Workload Identity Federation (WIF) so changes follow GitHub Flow PR reviews instead of ad-hoc console edits.

---

## 2. Structure & Exports

| Layer | Unit                          | Documentation                      | Agent Context                      | Responsibility                                                                                                                              |
| :---: | :---------------------------- | :--------------------------------- | :--------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------ |
| **3** | **GCP Landing Zone (`gcp/`)** | [`gcp/README.md`](./gcp/README.md) | [`gcp/AGENTS.md`](./gcp/AGENTS.md) | OpenTofu configuration for GCP Org `530268058180`, 7 DDD folders, `tupynambalucas-sso`, `tupynambalucas-workspace`, and GitHub Actions WIF. |

---

## 3. Configuration & Usage

- **State Backend**: Cloudflare R2 bucket `tupynambalucas-iac-state` (S3-compatible API with `use_lockfile = true`).
- **CI Workflow**: [`.github/workflows/gcp-iac.yml`](../.github/workflows/gcp-iac.yml) runs `tofu fmt`, `tofu validate`, and `tofu plan` on PRs and `tofu apply` exclusively on `main`.

---

## 4. Development & Verification

```bash
cd infra/gcp
tofu fmt -check -diff -recursive
tofu init -backend=false -input=false
tofu validate
```

- [Root Monorepo Router](../AGENTS.md)
- [Infra Context Router](./AGENTS.md)

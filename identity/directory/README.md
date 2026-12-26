# Identity Directory Reconciler (`foundation/identity/directory`)

Layer-3 declarative GitOps reconciler synchronizing GitHub Organization Teams (`tupynambalucas-dev`) into Cloud Identity Free Security Groups (`tupynambalucas.dev`) using dual keyless OIDC authentication (zero PATs, zero JSON keys, zero DWD).

---

## 1. Overview & Responsibilities

Replaces manual group membership maintenance between GitHub Teams and Google Cloud Identity / Cloudflare Access with a deterministic, fail-closed reconciler:

- **Default Dry-Run**: Runs in `--dry-run` mode unless `--apply` is explicitly passed.
- **Tier-0 Isolation**: Hard-blocks reconciliation of privileged IAM groups (`gcp-org-admins@`, `gcp-billing-admins@`).
- **Anti-Lockout & Circuit Breaker**: Protects `admin@tupynambalucas.dev` and `tupynamba@tupynambalucas.dev` from removal and aborts if an upstream API glitch returns zero members for a populated group.

---

## 2. Structure & Exports

| File                                             | Responsibility                                                                                            |
| :----------------------------------------------- | :-------------------------------------------------------------------------------------------------------- |
| [`mapping.yaml`](./mapping.yaml)                 | Declarative SSOT mapping GitHub usernames, static members, 9 synced teams, and protected accounts/groups. |
| [`sync-groups.mjs`](./sync-groups.mjs)           | Zero-dependency Node 22 ESM reconciler consuming GitHub Teams REST API and Cloud Identity Groups API v1.  |
| [`sync-groups.test.mjs`](./sync-groups.test.mjs) | Deterministic `node:test` suite verifying diff computation, Tier-0 guardrails, and circuit breaker logic. |

---

## 3. Configuration & Usage

Executed automatically by [`.github/workflows/sync-identity-groups.yml`](../../.github/workflows/sync-identity-groups.yml) on `main` pushes, daily `schedule`, and `workflow_dispatch`:

- **GitHub Auth**: Native GitHub App Workload Federation on `tupynambalucas-org-directory` (`DIRECTORY_APP_CLIENT_ID` repo variable, strictly `members: read`, zero private keys).
- **Google Auth**: GCP WIF (`identity-group-sync@tupynambalucas-sso.iam.gserviceaccount.com` assigned `Groups Administrator` in Google Admin Console).

---

## 4. Development & Verification

```bash
node --test identity/directory/sync-groups.test.mjs
```

- [Parent Identity README](../README.md)
- [Directory Context Router](./AGENTS.md)

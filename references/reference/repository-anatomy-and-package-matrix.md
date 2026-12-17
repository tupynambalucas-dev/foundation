# Repository Anatomy & Package Matrix (`tupynambalucas-dev/foundation`)

Deterministic inventory of all workspace packages, pipelines, and governance workflows in `tupynambalucas-dev/foundation`.

---

## Workspace Package Matrix

| Path                    | Workspace Name                                  | Runtime / Stack                  | Verification Scripts                                     |
| :---------------------- | :---------------------------------------------- | :------------------------------- | :------------------------------------------------------- |
| `distributions/`        | `@tupynambalucas-dev/foundation-distributions`  | Docker Buildx + Bash + JSON      | `lint` (JSON validation), `shellcheck` in CI             |
| `virtualization/`       | `@tupynambalucas-dev/foundation-virtualization` | Windows Registry + `.wslconfig`  | `lint` (`.reg` URL + `.wslconfig` validation)            |
| `identity/portal/core/` | `@tupynambalucas-dev/identity-portal-core`      | TypeScript + Zod v4              | `generate`, `build`, `typecheck`                         |
| `identity/portal/web/`  | `@tupynambalucas-dev/identity-portal-web`       | React 19 + Vite + Tailwind SSG   | `build` (15 SSG routes), `typecheck`                     |
| `identity/portal/api/`  | `@tupynambalucas-dev/identity-portal-api`       | Cloudflare Workers + Workflows   | `build`, `typecheck`, `test` (`node:test`), `cf-typegen` |
| `extensions/gh-tl/`     | `@tupynambalucas-dev/foundation-gh-tl`          | Go 1.27+ (`cmd/tl`)              | `lint` (`go vet`), `test` (`go test`), `build`           |
| `environment/`          | `@tupynambalucas-dev/foundation-environment`    | EditorConfig + VS Code JSON/YAML | `lint` (JSON validation)                                 |

## GitHub Actions Workflows

- `ci.yml`: Runs `pnpm lint`, `pnpm typecheck`, `pnpm build`, `pnpm test`, multi-OS Go CLI tests (with `-race` on Unix), JSON validation, and `shellcheck`.
- `release.yml`: Quality gates, multi-platform `gh-tl` cross-compilation (`windows-amd64`, `linux-amd64`, `linux-arm64`, `darwin-arm64`), `base` (`--load`) and `cluster` `.wsl` builds, SHA-256 digest stamping, `git-cliff` notes, and GitHub Release publication.
- `deploy-portal.yml`: Builds and deploys `identity-portal` via Wrangler, runs Discord `PATCH /applications/@me` auto-reconcile, and notifies `notify.tupynambalucas.dev`.
- `app-lifecycle-sync.yml`: Validates all 4 providers via Zod SSOT codegen and runs optional live drift audit (`agent-mesh/plugins/packages/identity/skills/github-app-operator/scripts/audit-apps.js`).
- `notify-release-changelog.yml`: Dispatches release changelog notifications via the org reusable workflow.

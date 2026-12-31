# Foundation Architecture & DDD Bounded-Context Topology

`tupynambalucas-dev/foundation` operates as the **Upstream Open Host Service (OHS)** for machine identities, sovereign WSL2 Linux distributions, host virtualization governance, developer CLI extensions, and IDE standards across the `tupynambalucas-dev` organization.

---

## Bounded Context Map

| Layer-2 Context  | Package Scope                                        | Responsibility                                                                                                                                               |
| :--------------- | :--------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `distributions/` | `@tupynambalucas-dev/foundation-distributions`       | Ubuntu 26.04 LTS `.wsl` rootfs builds (`base/`, `cluster/`, `home/`), `DistributionInfo.json`, Windows host `.wslconfig`/`.reg` (`host/`), and OOBE scripts. |
| `identity/`      | `@tupynambalucas-dev/identity-portal-{core,web,api}` | Multi-provider declarative SSOT app catalog (`github`, `gcloud`, `discord`, `meta`) and `identity-portal.tupynambalucas.dev`.                                |
| `extensions/`    | `@tupynambalucas-dev/foundation-gh-tl`               | Cross-platform Go CLI (`tl` / `gh tl`) covering `onboard`, `host`, `distro`, and `mesh`.                                                                     |
| `environment/`   | `@tupynambalucas-dev/foundation-environment`         | Universal `lf` formatting rules and VS Code profiles aligned to ESLint + Prettier + Go + Tailwind.                                                           |
| `references/`    | Documentation Hub                                    | Diataxis-structured guides and Architecture Decision Records.                                                                                                |

## Clean Root & Cross-Repo Boundaries

- **Single Go Module Boundary**: `go.mod` and `go.sum` reside strictly inside `extensions/gh-tl/` (never hoisted to repository root).
- **Real Domain Validation**: Non-TypeScript workspaces (`distributions`, `environment`, `extensions/gh-tl`, `extensions/gh-ssh`) run native domain validators (JSON/registry/`.wslconfig` assertions and `go vet`/`go test`) with zero dummy TypeScript stubs.
- **Organizational Sovereignty**: Downstream repositories (`platform`, `agent-mesh`, `docs`, `ecosystem/*`) consume machine identities and workstation tooling from `foundation` rather than re-implementing workstation bootstrap or identity catalogs.

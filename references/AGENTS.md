<context-hierarchy>
  <parent src="../AGENTS.md" type="global-rules" />
</context-hierarchy>

# References Documentation Bounded Context Agent Context Router (`foundation/references`)

Layer-2 context router for `foundation/references/`, the Diataxis-structured technical documentation hub for `tupynambalucas-dev/foundation`.

## Verification Commands (Commands-First)

```bash
pnpm format:check
```

## Architectural Boundaries & Ubiquitous Language

- **Strict Diataxis Quadrants**: Organize all documents into `tutorials/`, `how-to-guides/`, `reference/`, and `explanation/` without mixing learning-oriented and reference-oriented concerns.
- **External Reference Mirrors (`tupynambalucas-dev/external`)**: Never clone third-party repositories inside `foundation/references/`. Official Microsoft WSL and Windows Terminal read-only mirrors (`WSL`, `MicrosoftDocs/WSL`, `wslg`, `WSL2-Linux-Kernel`, `terminal`, `MicrosoftDocs/terminal`) live centrally in `tupynambalucas-dev/external` (`../../external/microsoft/` in the `org` workspace) and are hydrated on demand via `mani run external-sync tags=foundation && mani run external-setup`.
- **Layer-4+ Prohibition**: Quadrant subdirectories MUST NOT declare child `AGENTS.md` or boilerplate `README.md` files.

## Navigation Table

| Quadrant          | Documentation                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            | Responsibility                                          |
| :---------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------ |
| **Index**         | [`README.md`](./README.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | Master documentation hub and quadrant index.            |
| **Tutorials**     | [`tutorials/getting-started-with-foundation.md`](./tutorials/getting-started-with-foundation.md), [`tutorials/building-and-testing-custom-distros.md`](./tutorials/building-and-testing-custom-distros.md)                                                                                                                                                                                                                                                                                                                                                                                               | Step-by-step onboarding and distribution build labs.    |
| **How-To Guides** | [`how-to-guides/enrolling-wsl-distribution-catalog.md`](./how-to-guides/enrolling-wsl-distribution-catalog.md), [`how-to-guides/provisioning-kubernetes-cluster-in-wsl.md`](./how-to-guides/provisioning-kubernetes-cluster-in-wsl.md), [`how-to-guides/authoring-and-extending-gh-tl-cli.md`](./how-to-guides/authoring-and-extending-gh-tl-cli.md), [`how-to-guides/managing-hypervisor-with-wslconfig.md`](./how-to-guides/managing-hypervisor-with-wslconfig.md)                                                                                                                                     | Task-oriented operational runbooks.                     |
| **Reference**     | [`reference/cli-command-specification.md`](./reference/cli-command-specification.md), [`reference/distribution-catalog-schema.md`](./reference/distribution-catalog-schema.md), [`reference/repository-anatomy-and-package-matrix.md`](./reference/repository-anatomy-and-package-matrix.md), [`reference/systemd-units-and-oobe-spec.md`](./reference/systemd-units-and-oobe-spec.md)                                                                                                                                                                                                                   | Authoritative schemas, CLI flags, and package matrices. |
| **Explanation**   | [`explanation/foundation-architecture-and-ddd-topology.md`](./explanation/foundation-architecture-and-ddd-topology.md), [`explanation/identity-architecture-and-sts-decision.md`](./explanation/identity-architecture-and-sts-decision.md), [`explanation/modern-wsl-catalog-vs-legacy-distros.md`](./explanation/modern-wsl-catalog-vs-legacy-distros.md), [`explanation/host-readiness-and-powershell-deprecation.md`](./explanation/host-readiness-and-powershell-deprecation.md), [`explanation/distribution-as-code-and-oci-mechanics.md`](./explanation/distribution-as-code-and-oci-mechanics.md) | Architectural decisions and deep-dive design rationale. |

## Operational & Security Guardrails

- **Zero-Emoji & `en-US` Policy**: Strictly `en-US` with zero Unicode emojis and verified relative links (`./`, `../`).
- **No Gitignored Links**: Never link to `.agents/plans/` or `file:///` paths from committed reference docs.

## Architectural Plans & Dual-Storage Matrix

- Active plans reside under `../.agents/plans/{pending,backlog,completed,superseded}/` in `pt-BR` and stay mirrored in Dual-Storage.

## Required Skills

- **Documentation & Governance**: `readme-architect`, `readme-auditor`, `router-architect`.

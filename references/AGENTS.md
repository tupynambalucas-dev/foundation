<context-hierarchy>
  <parent-context path="../AGENTS.md" description="Layer 1: Foundation Monorepo Root Agent Context Router" />
  <system-instruction>
    AGENT: You are operating in the references bounded context of foundation. If you have not read "../AGENTS.md" in this session, read it first before proceeding.
  </system-instruction>
</context-hierarchy>

# Documentation Subsystem Agent Context (`references/`)

Layer-2 bounded context router for technical documentation in `foundation/references/`, structured according to the **Diataxis Framework**.

## Verification Commands (Commands-First)

```bash
pnpm format:check
```

## Navigation by Quadrant

- [README.md](./README.md): Master documentation hub and quadrant index.
- **Tutorials (`tutorials/`)**: [Getting Started with Foundation](./tutorials/getting-started-with-foundation.md), [Building Custom Distros](./tutorials/building-and-testing-custom-distros.md).
- **How-To Guides (`how-to-guides/`)**: [Enrolling WSL Catalog](./how-to-guides/enrolling-wsl-distribution-catalog.md), [Provisioning Kubernetes Cluster](./how-to-guides/provisioning-kubernetes-cluster-in-wsl.md), [Authoring gh-tl CLI Domains](./how-to-guides/authoring-and-extending-gh-tl-cli.md), [Managing Hypervisor Resources](./how-to-guides/managing-hypervisor-with-wslconfig.md).
- **Technical Reference (`reference/`)**: [CLI Command Specification](./reference/cli-command-specification.md), [Distribution Catalog Schema](./reference/distribution-catalog-schema.md), [Repository Anatomy & Package Matrix](./reference/repository-anatomy-and-package-matrix.md), [Systemd Units & OOBE Spec](./reference/systemd-units-and-oobe-spec.md).
- **Architecture Explanation (`explanation/`)**: [Foundation DDD Topology](./explanation/foundation-architecture-and-ddd-topology.md), [Identity Architecture & STS Decision](./explanation/identity-architecture-and-sts-decision.md), [Modern WSL Catalog Mechanics](./explanation/modern-wsl-catalog-vs-legacy-distros.md), [Host Readiness & PowerShell Deprecation](./explanation/host-readiness-and-powershell-deprecation.md), [Distribution-as-Code & OCI](./explanation/distribution-as-code-and-oci-mechanics.md).

## Scoped Guardrails

1. **Strict Diataxis Separation**: Respect `tutorials/`, `how-to-guides/`, `reference/`, and `explanation/` boundaries.
2. **Layer 4+ Prohibition**: Documentation quadrant subdirectories MUST NOT declare child `AGENTS.md` files.
3. **Zero-Emoji & `en-US` Policy**: Strictly `en-US` with zero emojis and relative links (`./`, `../`, never gitignored `.agents/plans/` links or `file:///`).

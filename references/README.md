# Foundation Technical Documentation Hub (`foundation/references`)

Authoritative Diataxis-structured technical documentation hub for `tupynambalucas-dev/foundation`, covering WSL2 custom distributions, Windows host virtualization, multi-provider machine identities and Cloudflare Identity Portal, the `gh-tl` Go CLI, and developer environment standards.

---

## 1. Tutorials (Learning-Oriented)

- [Getting Started with Foundation](./tutorials/getting-started-with-foundation.md)
- [Building and Testing Custom WSL2 Distributions](./tutorials/building-and-testing-custom-distros.md)

---

## 2. How-To Guides (Task-Oriented)

- [Enrolling the WSL2 Distribution Catalog](./how-to-guides/enrolling-wsl-distribution-catalog.md)
- [Managing Hypervisor Resources with `.wslconfig`](./how-to-guides/managing-hypervisor-with-wslconfig.md)
- [Provisioning a Local Kubernetes Cluster (`k3d`) in WSL2](./how-to-guides/provisioning-kubernetes-cluster-in-wsl.md)
- [Authoring and Extending `gh-tl` CLI Domains](./how-to-guides/authoring-and-extending-gh-tl-cli.md)

---

## 3. Reference (Information-Oriented)

- [CLI Command Specification (`tl` / `gh tl`)](./reference/cli-command-specification.md)
- [Distribution Catalog Schema (`ModernDistributions`)](./reference/distribution-catalog-schema.md)
- [Repository Anatomy & Package Matrix](./reference/repository-anatomy-and-package-matrix.md)
- [Systemd Units & OOBE Provisioning Spec](./reference/systemd-units-and-oobe-spec.md)

---

## 4. Explanation (Understanding-Oriented)

- [Foundation Architecture & DDD Bounded-Context Topology](./explanation/foundation-architecture-and-ddd-topology.md)
- [Machine Identity Architecture & STS Decision (ADR)](./explanation/identity-architecture-and-sts-decision.md)
- [Modern WSL Catalog vs Legacy Distributions](./explanation/modern-wsl-catalog-vs-legacy-distros.md)
- [Host Readiness & PowerShell Deprecation](./explanation/host-readiness-and-powershell-deprecation.md)
- [Distribution-as-Code & OCI Buildx Mechanics](./explanation/distribution-as-code-and-oci-mechanics.md)

---

## 5. External Reference Mirrors (`tupynambalucas-dev/external`)

Third-party reference source trees and upstream documentation consulted by `foundation` are never cloned inside `foundation/references/` so the four Diataxis quadrants remain pure. Official Microsoft WSL and Windows Terminal read-only mirrors (`MicrosoftDocs/WSL`, `microsoft/WSL`, `microsoft/wslg`, `microsoft/WSL2-Linux-Kernel`, `MicrosoftDocs/terminal`, `microsoft/terminal`) are maintained centrally in `tupynambalucas-dev/external` (mounted at `../../external/microsoft/` inside the `org` meta-repository):

```bash
# From org/ root (hydrates only foundation mirrors and enforces pushurl=DISABLED + sparse-checkout)
mani run external-sync tags=foundation
mani run external-setup
mani run external-overview
```

---

## 6. Governance & Context

- [Root Monorepo README](../README.md)
- [References Context Router](./AGENTS.md)
- [License](../LICENSE): Apache License 2.0

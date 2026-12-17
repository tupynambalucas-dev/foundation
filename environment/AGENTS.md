<context-hierarchy>
  <parent src="../AGENTS.md" type="monorepo-root-rules" />
  <system-instruction>
    AGENT: You are operating within the Developer Environment Bounded Context (foundation/environment). This subsystem governs universal editor standards, formatting specifications, and VS Code workspace profile declarations.
  </system-instruction>
</context-hierarchy>

# Developer Environment Bounded Context Agent Context Router

Layer-2 bounded context router for `foundation/environment/` (`@tupynambalucas-dev/foundation-environment`).

## Verification Commands (Commands-First)

```bash
pnpm --filter @tupynambalucas-dev/foundation-environment lint
```

## Architectural Boundaries & Ubiquitous Language

- **Domain Scope**: Developer workspace configuration, universal formatting standards (`lf`, 2 spaces, UTF-8), and VS Code profiling aligned with the organization's ESLint + Prettier + Go + Tailwind stack.
- **Universal Standards (`standards/`)**: Tool-agnostic `.editorconfig` template and formatting rules.
- **IDE Subdomain (`ide/vscode/`)**: Authoritative VS Code templates, extension compatibility matrix, and profiles.

## Subsystem Navigation

| Structural Unit              | Context Router                                   | Documentation                                                      | Responsibility                                             |
| :--------------------------- | :----------------------------------------------- | :----------------------------------------------------------------- | :--------------------------------------------------------- |
| **Standards (`standards/`)** | -                                                | [`standards/formatting-rules.md`](./standards/formatting-rules.md) | Universal whitespace (`lf`) and encoding rules.            |
| **IDE Profiles (`ide/`)**    | Governed by this router                          | [`ide/README.md`](./ide/README.md)                                 | Grouping folder for active IDE profile governance.         |
| **VS Code (`ide/vscode/`)**  | [`ide/vscode/AGENTS.md`](./ide/vscode/AGENTS.md) | [`ide/vscode/README.md`](./ide/vscode/README.md)                   | Official enterprise VS Code profiles and matrix (Layer 3). |

## Governance Invariants

- **Zero-Emoji Policy**: Emojis are strictly forbidden across all settings and documentation.
- **Stack Alignment**: Never recommend conflicting formatters/linters (`biomejs.biome`) alongside `dbaeumer.vscode-eslint` + `esbenp.prettier-vscode`.
- **No Layer 4+ Routers**: Child folders under `vscode/` (`shared/`, `profiles/`, `matrix/`) must not contain `AGENTS.md` files.

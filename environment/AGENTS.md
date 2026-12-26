<context-hierarchy>
  <parent src="../AGENTS.md" type="global-rules" />
</context-hierarchy>

# Developer Environment Bounded Context Agent Context Router (`@tupynambalucas-dev/foundation-environment`)

Layer-2 context router for `foundation/environment/`, governing universal editor standards, formatting specifications (`lf`, 2 spaces, UTF-8), and enterprise VS Code workspace profile declarations.

## Verification Commands (Commands-First)

```bash
pnpm --filter @tupynambalucas-dev/foundation-environment lint
```

## Architectural Boundaries & Ubiquitous Language

- **Universal Standards (`standards/`)**: Tool-agnostic `.editorconfig` template and formatting rules aligned with ESLint + Prettier + Go + Tailwind.
- **IDE Subdomain (`ide/vscode/`)**: Authoritative VS Code templates, exportable `.code-profile` bundles, and cross-OS extension compatibility matrix.
- **3-Layer Ceiling**: Intermediate grouping folder `ide/` and Layer-4+ folders under `ide/vscode/` (`shared/`, `profiles/`, `matrix/`) MUST NOT declare `AGENTS.md`.

## Navigation Table

|  Layer  | Structural Unit              | Context Router                                   | Documentation                                                      | Responsibility                                                |
| :-----: | :--------------------------- | :----------------------------------------------- | :----------------------------------------------------------------- | :------------------------------------------------------------ |
|  **2**  | **Subsystem Docs**           | [`AGENTS.md`](./AGENTS.md)                       | [`README.md`](./README.md)                                         | Environment standards and IDE governance overview.            |
|  **3**  | **VS Code (`ide/vscode/`)**  | [`ide/vscode/AGENTS.md`](./ide/vscode/AGENTS.md) | [`ide/vscode/README.md`](./ide/vscode/README.md)                   | Enterprise VS Code profiles, templates, and extension matrix. |
| **Ref** | **Standards (`standards/`)** | -                                                | [`standards/formatting-rules.md`](./standards/formatting-rules.md) | Universal whitespace (`lf`) and UTF-8 encoding rules.         |
| **Ref** | **IDE Grouping (`ide/`)**    | -                                                | [`ide/README.md`](./ide/README.md)                                 | Grouping index for active IDE profile governance.             |

## Operational & Security Guardrails

- **Stack Alignment**: Never recommend conflicting formatters or linters (`biomejs.biome`) alongside `dbaeumer.vscode-eslint` and `esbenp.prettier-vscode`.
- **Zero-Emoji & Pure Config**: Never embed Unicode emojis or personal machine paths in shared templates or profiles.

## Architectural Plans & Dual-Storage Matrix

- Active plans reside under `../.agents/plans/{pending,backlog,completed,superseded}/` in `pt-BR` and stay mirrored in Dual-Storage.

## Required Skills

- **Workspace Governance**: `vscode-workspace-architect`, `router-architect`, `readme-architect`.

<context-hierarchy>
  <parent src="../../../AGENTS.md" type="global-rules" />
  <parent src="../../AGENTS.md" type="bounded-context-rules" />
</context-hierarchy>

# VS Code Domain Slice Agent Context Router (`foundation/environment/ide/vscode`)

Layer-3 context router for `foundation/environment/ide/vscode/`, managing enterprise Visual Studio Code configuration templates, official profiles, and cross-OS extension compatibility matrices.

## Verification Commands (Commands-First)

```bash
pnpm --filter @tupynambalucas-dev/foundation-environment lint
```

## Architectural Boundaries & Ubiquitous Language

- **Shared Templates (`shared/`)**: Common `settings.template.json` and `extensions.template.json` aligned with the organization's ESLint + Prettier + Go + Tailwind stack.
- **Exportable Profiles (`profiles/`)**: Role-scoped `.code-profile` JSON definitions (`frontend.code-profile`, `backend.code-profile`).
- **Compatibility Matrix (`matrix/`)**: Declarative cross-OS extension compatibility catalog (`extensions-compatibility.yaml`).

## Navigation Table

|  Layer  | Structural Unit          | Documentation / Source     | Responsibility                                                       |
| :-----: | :----------------------- | :------------------------- | :------------------------------------------------------------------- |
|  **3**  | **Package Docs**         | [`README.md`](./README.md) | Profile catalog, setup instructions, and extension standards.        |
| **Cfg** | **Shared Templates**     | [`shared/`](./shared/)     | Base settings and extension recommendations.                         |
| **Cfg** | **Profiles**             | [`profiles/`](./profiles/) | Exportable role-based VS Code profile definitions.                   |
| **Cfg** | **Compatibility Matrix** | [`matrix/`](./matrix/)     | Cross-OS extension support matrix (`extensions-compatibility.yaml`). |

## Operational & Security Guardrails

- **Formatter Exclusivity**: Keep `dbaeumer.vscode-eslint` and `esbenp.prettier-vscode` as the canonical JS/TS toolchain; never introduce conflicting formatters (`biomejs.biome`).
- **Layer-4+ Prohibition**: Never create `AGENTS.md` inside `shared/`, `profiles/`, or `matrix/`.

## Required Skills

- **Workspace Governance**: `vscode-workspace-architect`, `router-architect`, `readme-architect`.

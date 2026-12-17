<context-hierarchy>
  <parent src="../../../AGENTS.md" type="global-rules" />
  <parent src="../../AGENTS.md" type="bounded-context-rules" />
  <system-instruction>
    AGENT: You are operating within the VS Code Domain Slice (foundation/environment/ide/vscode). If you have not read "../../../AGENTS.md" and "../../AGENTS.md" in this session, read them first before proceeding.
  </system-instruction>
</context-hierarchy>

# VS Code Domain Slice Agent Context Router

Manages enterprise Visual Studio Code configurations, official profiles, and extension compatibility matrices aligned with the organization's ESLint + Prettier + Go + Tailwind stack.

## Verification Commands (Commands-First)

```bash
pnpm --filter @tupynambalucas-dev/foundation-environment lint
```

## Sub-path Layout

- **`shared/`**: Common VS Code templates (`settings.template.json`, `extensions.template.json`).
- **`profiles/`**: Exportable JSON profile definitions (`frontend.code-profile`, `backend.code-profile`).
- **`matrix/`**: Extension compatibility matrix across operating systems (`extensions-compatibility.yaml`).

# Developer Environment Standards (`@tupynambalucas-dev/foundation-environment`)

Layer-2 bounded context governing universal editor formatting specifications (`lf`, 2-space indentation, UTF-8) and official Visual Studio Code workspace profiles aligned with the organization's ESLint + Prettier + Go + Tailwind stack.

---

## 1. Architecture Overview

```text
environment/
├── standards/
│   ├── editorconfig.template   # Universal .editorconfig template (LF enforced)
│   └── formatting-rules.md     # Cross-repository formatting specification
├── ide/
│   ├── README.md               # IDE subdomain index
│   └── vscode/                 # Layer-3 VS Code templates, profiles, and compatibility matrix
├── package.json                # JSON template validation script
├── AGENTS.md                   # Layer-2 AI context router
└── README.md                   # Subsystem documentation
```

---

## 2. Verification

```bash
pnpm --filter @tupynambalucas-dev/foundation-environment lint
```

---

## 3. Governance & Context

- [Root Monorepo README](../README.md)
- [Environment Context Router](./AGENTS.md)
- [VS Code Profiles](./ide/vscode/README.md)
- [License](../LICENSE): Apache License 2.0

# Visual Studio Code Governance (`foundation/environment/ide/vscode`)

Official Visual Studio Code settings, extension recommendations, cross-platform compatibility matrix, and exportable profiles aligned with the organization's ESLint, Prettier (`lf`), Go, Docker, and Tailwind CSS toolchain.

---

## 1. Directory Layout

```text
vscode/
├── shared/
│   ├── settings.template.json      # Canonical LF, Prettier-on-save, telemetry-off defaults
│   └── extensions.template.json    # ESLint, Prettier, Go, Tailwind, Docker, EditorConfig
├── matrix/
│   └── extensions-compatibility.yaml # Supported OS matrix (win32, darwin, linux)
├── profiles/
│   ├── backend.code-profile        # Go + TypeScript + Docker profile
│   └── frontend.code-profile       # React + Tailwind + ESLint + Prettier profile
├── AGENTS.md                       # Layer-3 AI context router
└── README.md                       # Package documentation
```

---

## 2. Verification

```bash
pnpm --filter @tupynambalucas-dev/foundation-environment lint
```

---

## 3. Governance & Context

- [IDE Grouping README](../README.md)
- [Environment Subsystem README](../../README.md)
- [VS Code Context Router](./AGENTS.md)
- [License](../../../LICENSE): Apache License 2.0

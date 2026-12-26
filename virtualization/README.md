# Windows Host Virtualization & Registry Governance (`@tupynambalucas-dev/foundation-virtualization`)

Layer-2 bounded context governing Windows 11 WSL2 hypervisor configuration (`%UserProfile%\.wslconfig`) and Windows Registry `ModernDistributions` catalog federation (`HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Lxss`).

---

## 1. Architecture Overview

```text
virtualization/
├── config/
│   └── .wslconfig.example      # Authoritative WSL2 hypervisor bounds (16GB, 8 cores, dnsTunneling)
├── registry/
│   └── tupynambalucas-dev.reg  # Additive DistributionListUrlAppend registry entry (foundation releases)
├── package.json                # JSON/.reg/.wslconfig lint validation
├── AGENTS.md                   # Layer-2 AI context router
└── README.md                   # Subsystem documentation
```

_(Legacy PowerShell installers and local manifest override scripts were retired in favor of native Go commands: `gh tl host prepare`, `gh tl host prepare --local-manifest <path>`, and `gh tl host prepare --clear-override`.)_

---

## 2. Verification

```bash
pnpm --filter @tupynambalucas-dev/foundation-virtualization lint
gh tl host verify
```

---

## 3. Governance & Context

- [Root Monorepo README](../README.md)
- [Virtualization Context Router](./AGENTS.md)
- [Hypervisor Management How-To](../references/how-to-guides/managing-hypervisor-with-wslconfig.md)
- [License](../LICENSE): Apache License 2.0

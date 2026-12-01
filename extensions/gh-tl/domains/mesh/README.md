# Agent Mesh Provisioning Domain (`domains/mesh`)

Implements the `tl mesh` (`gh tl mesh`) Cobra command slice for provisioning, synchronizing, and auditing `@tupynambalucas-dev/agent-mesh` corporate plugin packs (`preset-core`, `preset-github`, `preset-cloud`, `preset-workspace`, `preset-profile`, `preset-all`) across Google Antigravity, Claude Code, and Agent Plugins 1.0.0.

## 1. Subcommands

- `gh tl mesh init [--preset <packs>] [--target <all|claude|antigravity|copilot>] [--json]`
- `gh tl mesh sync [--scope <user|project>] [--source-dir <path>] [--dry-run] [--json]`
- `gh tl mesh preset list [--json]`
- `gh tl mesh preset apply <preset>`
- `gh tl mesh doctor [--json]`
- `gh tl mesh prune [--scope <user|project>] [--dry-run] [--json]`

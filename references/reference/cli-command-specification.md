# CLI Command Specification (`tl` / `gh tl`)

Authoritative command, flag, and exit-code specification for `foundation/extensions/gh-tl` (`@tupynambalucas-dev/foundation-gh-tl`), invocable as `tl <command>` or `gh tl <command>`.

---

## Command Tree

| Command                                     | Purpose                                                                                                                                                                                                                                                                                  |
| :------------------------------------------ | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `tl onboard`                                | Generates Ed25519 SSH keypair, uploads Auth + Signing keys via `gh`, writes `~/.gitconfig-tupynambalucas-dev`, binds conditional `hasconfig:remote.*.url` includes, updates `allowed_signers`, and runs `tl verify`.                                                                     |
| `tl verify`                                 | Executes pre-flight workstation verification gates (Git `>= 2.36.0`, SSH `github_tupynambalucas-dev_ed25519.pub`, Mani, Node/pnpm, SSH `insteadOf` rewrite, conditional Git identity).                                                                                                   |
| `tl host prepare`                           | Registers `DistributionListUrlAppend` in HKLM (supports `--catalog-url`, `--local-manifest <path>`, `--clear-override`), backs up and deploys `%UserProfile%\.wslconfig`, and stages `monygang.png` into Windows Terminal fragments.                                                     |
| `tl host verify`                            | Audits 6 Windows host readiness gates (Admin token, Registry catalog, `.wslconfig`, Terminal assets, WSL engine, Gate 6 Cloudflare `cf` CLI). Returns exit code `1` if any critical gate fails.                                                                                          |
| `tl distro list`                            | Lists distributions from local `distributions/catalog/DistributionInfo.json` or `DefaultCatalogURL` (`tupynambalucas-dev/foundation`).                                                                                                                                                   |
| `tl distro status`                          | Displays host `.wslconfig` state and installed WSL2 distributions.                                                                                                                                                                                                                       |
| `tl distro install [name]`                  | Auto-enrolls catalog if needed and installs via `wsl.exe`, or installs offline with `--from-file <path> --sha256 <0x...>`.                                                                                                                                                               |
| `tl mesh init\|sync\|preset\|doctor\|prune` | Manages `.agent-mesh.json` lockfiles, 18-plugin corporate packs (`core`, `github`, `cloud`, `workspace`, `profile`, `all`), atomic multi-harness physical staging (`antigravity`, `claude`, `copilot`), orphan pruning, and readiness checks (`doctor` returns exit code `1` on `FAIL`). |

## Key Flags

- **`tl onboard`**: `--name <string>`, `--email <string>` (default `contato@tupynambalucas.dev`), `--key-path <path>`, `--org <slug>` (default `tupynambalucas-dev`), `--skip-upload`, `--verify` (runs verification only without mutating host state).
- **`tl host prepare`**: `--catalog-url <url>`, `--local-manifest <path>`, `--clear-override`, `--skip-wslconfig`, `--skip-wallpaper`.
- **`tl distro install`**: `--from-file <path>`, `--sha256 <0xhex>`.
- **`tl mesh sync`**: `--scope <user|project>`, `--lockfile <path>`, `--source-dir <dir>` (required for non-dry-run physical staging), `--dry-run`, `--json`.

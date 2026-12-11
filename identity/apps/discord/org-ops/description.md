<!-- portal-summary: Modular Serverless Discord Ops Slash-Commands Application (Ed25519 HTTP Interactions) for internal /status, /drift, /pr, and /deploy operations on tupynambalucas.dev. -->

# tupynambalucas-org-ops

Modular Tier 3 Discord Application providing serverless HTTP Interactions (Slash Commands) for internal engineering and operations teams on `tupynambalucas.dev`.

## Responsibilities

- Execute internal Slash Commands (`/status`, `/drift`, `/pr`, `/deploy`) inside restricted `OPERATIONS` and `ENGINEERING` channels.
- Verify every interaction cryptographically using Ed25519 signatures on Cloudflare Workers (`platform/communications/discord`).
- Operate with zero Privileged Intents and zero 24/7 Gateway infrastructure.

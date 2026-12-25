# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Bug Fixes

- **portal:** use relative ./src/* paths for TypeScript 6 compliance (@tupynambalucas) ([#70](https://github.com/tupynambalucas-dev/foundation/pull/70)) ([544a553](https://github.com/tupynambalucas-dev/foundation/commit/544a553f16bc6aad0c59d8f5ebbdd76d07e79cbb))

## [0.2.0](https://github.com/tupynambalucas-dev/foundation/compare/v0.1.0...v0.2.0) (2026-12-20)

### Features

- **gh-ssh:** add Go gh CLI extension for SSH vault and CI/release gates (@tupynambalucas) ([#68](https://github.com/tupynambalucas-dev/foundation/pull/68)) ([9a667fc](https://github.com/tupynambalucas-dev/foundation/commit/9a667fca64aff4145cb32db73981434c1c752fb2))
- **identity:** add meta provider schema support and org-meta app manifest (@tupynambalucas) ([#61](https://github.com/tupynambalucas-dev/foundation/pull/61)) ([8356eb3](https://github.com/tupynambalucas-dev/foundation/commit/8356eb35f75df2c4d10e77a36336766beea72f0c))
- **identity:** detect Discord GUILD_MEMBERS intent, team_id, and org-ops endpoint drift (@tupynambalucas) ([#59](https://github.com/tupynambalucas-dev/foundation/pull/59)) ([98dcd56](https://github.com/tupynambalucas-dev/foundation/commit/98dcd567bc9dd4d9e7b1dccae448011269c05b8a))
- **identity:** support Worker secret tokens for org-community and org-ops (@tupynambalucas) ([#58](https://github.com/tupynambalucas-dev/foundation/pull/58)) ([8d62e47](https://github.com/tupynambalucas-dev/foundation/commit/8d62e472dbba350ca9cf4fa13b30d9c6229590ae))
- **identity:** register org-community and org-ops Discord app IDs (@tupynambalucas) ([#56](https://github.com/tupynambalucas-dev/foundation/pull/56)) ([0ef91f1](https://github.com/tupynambalucas-dev/foundation/commit/0ef91f13789e7a00914e242f4c3e42a80998d83b))
- **identity:** dispatch PR ready and security gate alerts to Discord via RPC (@tupynambalucas) ([#55](https://github.com/tupynambalucas-dev/foundation/pull/55)) ([131ce55](https://github.com/tupynambalucas-dev/foundation/commit/131ce55c6712c1b23dcd33fda499398975881fbb))
- **identity:** modularize Discord apps and grant org-comms full authority (@tupynambalucas) ([#52](https://github.com/tupynambalucas-dev/foundation/pull/52)) ([f3bce93](https://github.com/tupynambalucas-dev/foundation/commit/f3bce931cdcb56b5d9b178a97ca44d349c99b80a))
- **identity:** record org-comms app ID and add 1-click Discord install (@tupynambalucas) ([#51](https://github.com/tupynambalucas-dev/foundation/pull/51)) ([c0a268a](https://github.com/tupynambalucas-dev/foundation/commit/c0a268ad38eafebb45c72decd168b08e475e2c28))
- **identity:** automate Discord GitOps reconcile and drift detection (@tupynambalucas) ([#49](https://github.com/tupynambalucas-dev/foundation/pull/49)) ([c46fc55](https://github.com/tupynambalucas-dev/foundation/commit/c46fc55d95731af694d670bf36d5d050d8c2f27e))
- **identity:** align org-communications Discord bitfield to 805325968 (@tupynambalucas) ([#48](https://github.com/tupynambalucas-dev/foundation/pull/48)) ([de06fc9](https://github.com/tupynambalucas-dev/foundation/commit/de06fc9d5e56faf7ef8c002e13a0e7de10f486c9))
- **workstation:** bake official cf CLI into WSL2 base and host verify (@tupynambalucas) ([#47](https://github.com/tupynambalucas-dev/foundation/pull/47)) ([c566f82](https://github.com/tupynambalucas-dev/foundation/commit/c566f82aed75721232365a2f2b53badc01cb7aac))
- **identity-portal:** add scheduled drift audit and notifications binding (@tupynambalucas) ([#39](https://github.com/tupynambalucas-dev/foundation/pull/39)) ([ce2d21a](https://github.com/tupynambalucas-dev/foundation/commit/ce2d21ac0b5f1b42d1d8bed371440da5c281cef6))
- **gh-tl:** add domains/mesh provisioning slice for agent-mesh packs (@tupynambalucas) ([#38](https://github.com/tupynambalucas-dev/foundation/pull/38)) ([d79d48c](https://github.com/tupynambalucas-dev/foundation/commit/d79d48c19286aac59a4fc34ba48bd7d47be6bf28))
- **identity-portal:** harden Zero Trust CORS, Vite 8, Turnstile and edge security (@tupynambalucas) ([#37](https://github.com/tupynambalucas-dev/foundation/pull/37)) ([8edcf17](https://github.com/tupynambalucas-dev/foundation/commit/8edcf178091d5ce92021c5f3002829842892cb38))
- **portal:** add App-ID drift detection and Zero Trust drift UI (@tupynambalucas) ([#36](https://github.com/tupynambalucas-dev/foundation/pull/36)) ([0e07229](https://github.com/tupynambalucas-dev/foundation/commit/0e072295308881a44fcc279261df49033ac31971))
- **identity:** unify Zod SSOT, org-* rename-proof gates, 3-file manifests, and SSG portal (@tupynambalucas) ([#35](https://github.com/tupynambalucas-dev/foundation/pull/35)) ([b3e9a68](https://github.com/tupynambalucas-dev/foundation/commit/b3e9a680c4c159ac02765995337c86b21df0833a))
- **portal:** add build-time TypeScript app registry codegen in core (@tupynambalucas) ([#34](https://github.com/tupynambalucas-dev/foundation/pull/34)) ([339cfaf](https://github.com/tupynambalucas-dev/foundation/commit/339cfafa1a60e909ab12f4bc7d955d6e96b7f6e6))
- **identity:** set live Guardian App ID 5959745 and canonical Markdown manifest descriptions (@tupynambalucas) ([#30](https://github.com/tupynambalucas-dev/foundation/pull/30)) ([9ce51c6](https://github.com/tupynambalucas-dev/foundation/commit/9ce51c6c2492dba03418d3aee1c192b8ff44e2a0))
- **portal:** add Zero Trust manifest provision route and auto-create Infisical folders (@tupynambalucas) ([#28](https://github.com/tupynambalucas-dev/foundation/pull/28)) ([061c8c4](https://github.com/tupynambalucas-dev/foundation/commit/061c8c4c10d11ff8c612086045f99665d3bbc003))
- **identity:** align 4-tier GitHub App manifests and add app-lifecycle-sync workflow (@tupynambalucas) ([#27](https://github.com/tupynambalucas-dev/foundation/pull/27)) ([087527a](https://github.com/tupynambalucas-dev/foundation/commit/087527a75c998c8530a4b310ddc912f9409d27e0))
- **broker:** align MCP contract, add JWKS OIDC verification, 55m cache, and org-manager tier (@tupynambalucas) ([#26](https://github.com/tupynambalucas-dev/foundation/pull/26)) ([c2c0259](https://github.com/tupynambalucas-dev/foundation/commit/c2c02591e4445a71bad9ccecc3b4c13d1a14db97))
- **portal:** add Cloudflare Workflows 7-gate PR evaluator and GitHub webhooks (@tupynambalucas) ([#25](https://github.com/tupynambalucas-dev/foundation/pull/25)) ([73f4394](https://github.com/tupynambalucas-dev/foundation/commit/73f4394caaacf5683a16083163b99b72302666eb))
- **identity:** adopt 4-app matrix and docusaurus changelog format (@tupynambalucas) ([#22](https://github.com/tupynambalucas-dev/foundation/pull/22)) ([f4d5125](https://github.com/tupynambalucas-dev/foundation/commit/f4d5125e9f98a48b42bc80aa339cfaff674df934))
- **identity:** add pr-verifier tool and expand broker policies (@tupynambalucas) ([#20](https://github.com/tupynambalucas-dev/foundation/pull/20)) ([571230c](https://github.com/tupynambalucas-dev/foundation/commit/571230c2a578edee3f35f027cfcf107eb9dc0dbc))
- **identity:** implement online signing key verification and oidc token brokerage (@tupynambalucas) ([57c70da](https://github.com/tupynambalucas-dev/foundation/commit/57c70da7c185e08dd5c7591f675ca12d635408c3))
- **portal:** evolve identity portal to react 19 with fsd architecture and vite (@tupynambalucas) ([453146b](https://github.com/tupynambalucas-dev/foundation/commit/453146b4e87627cbf53fe43abe3edc7195e76130))
- **identity:** implement token broker, multi-provider identity, and cloudflare portal (@tupynambalucas) ([0bc6b54](https://github.com/tupynambalucas-dev/foundation/commit/0bc6b544eb3bf9193540bebb01a47294d5a77865))
- **release:** deploy modular composite actions, cliff.toml, and 3-job atomic release pipeline (@tupynambalucas) ([#9](https://github.com/tupynambalucas-dev/foundation/pull/9)) ([c921548](https://github.com/tupynambalucas-dev/foundation/commit/c921548fa9c23403869112ad6edc97f456ba3420))
- **host:** implement universal go host readiness and deprecate powershell installer (@tupynambalucas) ([9c99bf8](https://github.com/tupynambalucas-dev/foundation/commit/9c99bf891b28fd089b78c1f96f51f950a13e5d8f))
- **workstation:** establish bounded-context monorepo and readme (@tupynambalucas) ([b3ac933](https://github.com/tupynambalucas-dev/foundation/commit/b3ac933ec149c366efe835e040ea89675cd23e9f))

### Bug Fixes

- **identity:** invoke NOTIFICATIONS.dispatchAlert directly on Workers RPC stub (@tupynambalucas) ([#57](https://github.com/tupynambalucas-dev/foundation/pull/57)) ([2c3e4f5](https://github.com/tupynambalucas-dev/foundation/commit/2c3e4f5c92e026c8b0f969e72c00eb4e4bfa99c8))
- **identity:** clear default install link for private Discord bots (@tupynambalucas) ([#54](https://github.com/tupynambalucas-dev/foundation/pull/54)) ([b1c949a](https://github.com/tupynambalucas-dev/foundation/commit/b1c949a01429763ea640c55c47932a7403501110))
- **portal:** authenticate /api/apps/status via Guardian IAT for private org apps (@tupynambalucas) ([#32](https://github.com/tupynambalucas-dev/foundation/pull/32)) ([d84f9cf](https://github.com/tupynambalucas-dev/foundation/commit/d84f9cff9001318fe802af93d0ee319f205cac0e))
- **identity:** remove built-in installation events from guardian manifest (@tupynambalucas) ([#29](https://github.com/tupynambalucas-dev/foundation/pull/29)) ([0866a11](https://github.com/tupynambalucas-dev/foundation/commit/0866a1145ed26e6913fd50e569bddc3fb8cebeda))
- **changelog:** align cliff toml and changelog with foundation repository naming and docusaurus format (@tupynambalucas) ([#21](https://github.com/tupynambalucas-dev/foundation/pull/21)) ([0f3713c](https://github.com/tupynambalucas-dev/foundation/commit/0f3713c4dfe61cb3d39c25d67ead2f6896149f9e))
- **portal:** delegate clean url routing to cloudflare static assets (@tupynambalucas) ([5f5ef11](https://github.com/tupynambalucas-dev/foundation/commit/5f5ef117fd28f22de2da02a0f5565eeab9297671))
- **portal:** update custom domain pattern for cloudflare workers (@tupynambalucas) ([1569440](https://github.com/tupynambalucas-dev/foundation/commit/1569440f19f1283c126dc842543b34082877ae71))
- **portal:** resolve pnpm catalog protocol and add wrangler dependency for ci (@tupynambalucas) ([af6bbba](https://github.com/tupynambalucas-dev/foundation/commit/af6bbba41eb69e0421400c1e9de072ddddfd9ee5))
- **ci:** pin cloudflare wrangler action to valid v4.1.3 commit sha (@tupynambalucas) ([06316f4](https://github.com/tupynambalucas-dev/foundation/commit/06316f44681a5a976958937b6a11106092928e53))
- **cli:** track host readiness domain and resolve shellcheck warnings (@tupynambalucas) ([3af302b](https://github.com/tupynambalucas-dev/foundation/commit/3af302b559d10faa45b330ffc564d7928f4a5562))
- **ignore:** remove trailing wildcard from .ignore and .rgignore (@tupynambalucas) ([#5](https://github.com/tupynambalucas-dev/foundation/pull/5)) ([0b775d8](https://github.com/tupynambalucas-dev/foundation/commit/0b775d88c1d4a4d5c5944614ecd39e658704762a))

### Documentation

- **agents:** add Commands-First blocks to remaining foundation routers (@tupynambalucas) ([#63](https://github.com/tupynambalucas-dev/foundation/pull/63)) ([e22a8e6](https://github.com/tupynambalucas-dev/foundation/commit/e22a8e6345e523a2d53c15610f5e8a293dbee926))
- **identity:** deepen all 9 app READMEs and subsystem catalog (@tupynambalucas) ([#62](https://github.com/tupynambalucas-dev/foundation/pull/62)) ([fe1eb75](https://github.com/tupynambalucas-dev/foundation/commit/fe1eb7595f59c85ff8814767b72d0328985eb812))
- **identity:** modernize Layer-2 AGENTS.md router with Commands-First and Discord tiers (@tupynambalucas) ([#60](https://github.com/tupynambalucas-dev/foundation/pull/60)) ([9853724](https://github.com/tupynambalucas-dev/foundation/commit/9853724ccdbf8ed19fe6f24a4c12cdf89591f3d3))
- **identity:** align ops-bot manifest to hybrid tupynambalucas.dev server (@tupynambalucas) ([#43](https://github.com/tupynambalucas-dev/foundation/pull/43)) ([b475a08](https://github.com/tupynambalucas-dev/foundation/commit/b475a0885e0ae437ec7a66d888f5b96f3530de80))
- **foundation:** align 3-layer bounded context AGENTS.md routers and README.md (@tupynambalucas) ([#33](https://github.com/tupynambalucas-dev/foundation/pull/33)) ([d0a40d5](https://github.com/tupynambalucas-dev/foundation/commit/d0a40d5563f0d6ec2e11a90783257acc969a24b3))
- **changelog:** align with docusaurus pull request link format (@tupynambalucas) ([#11](https://github.com/tupynambalucas-dev/foundation/pull/11)) ([7770bec](https://github.com/tupynambalucas-dev/foundation/commit/7770bec1f95ce1a75089f9516635eeff3510d3ff))
- **changelog:** standardize v0.1.0 entries and set release title to version (@tupynambalucas) ([#10](https://github.com/tupynambalucas-dev/foundation/pull/10)) ([818f382](https://github.com/tupynambalucas-dev/foundation/commit/818f382e70f29ec34af9e187399e0585b1c07c96))
- **workstation:** align subsystems and navigation with bounded context architecture (@tupynambalucas) ([#8](https://github.com/tupynambalucas-dev/foundation/pull/8)) ([9dbe97b](https://github.com/tupynambalucas-dev/foundation/commit/9dbe97b6e3b3bca4ed0eb6af3a797c666f40181d))
- **references:** establish diataxis hub and realign context routers (@tupynambalucas) ([1f9d2ef](https://github.com/tupynambalucas-dev/foundation/commit/1f9d2efc4994b49f6c65d22de364bbf9033593ec))
- **workstation:** align release catalog URLs and enrich DDD strategic architecture (@tupynambalucas) ([365f8c5](https://github.com/tupynambalucas-dev/foundation/commit/365f8c542d75872a9e946951034d857368b2aefd))
- **agents:** enforce .agents/plans storage and clean ignore triad (@tupynambalucas) ([#4](https://github.com/tupynambalucas-dev/foundation/pull/4)) ([bc0c680](https://github.com/tupynambalucas-dev/foundation/commit/bc0c680e15cd816b474a963675a3aa00dc4e9830))
- **agents:** document plan dual-storage and register plugins (@tupynambalucas) ([#3](https://github.com/tupynambalucas-dev/foundation/pull/3)) ([6bee356](https://github.com/tupynambalucas-dev/foundation/commit/6bee356655a8a5110590488517659d43893e9bed))

### Code Refactoring

- **foundation:** decommission broker, harden portal and gh-tl, fix CI and docs (@tupynambalucas) ([#64](https://github.com/tupynambalucas-dev/foundation/pull/64)) ([512445b](https://github.com/tupynambalucas-dev/foundation/commit/512445be2cfa250887509e6dc9bf95e0fa2c0ae4))
- **identity:** rename Discord app to tupynambalucas-org-comms (@tupynambalucas) ([#50](https://github.com/tupynambalucas-dev/foundation/pull/50)) ([23ea2cd](https://github.com/tupynambalucas-dev/foundation/commit/23ea2cd6fcf1b1b8ec98f7f74f9749283b31d78b))
- **identity:** align notifications service binding and discord app ssot (@tupynambalucas) ([#46](https://github.com/tupynambalucas-dev/foundation/pull/46)) ([56ea1e4](https://github.com/tupynambalucas-dev/foundation/commit/56ea1e4741f6e616952e47f5d1b220961ec3f809))
- **identity:** rename discord app to tupynambalucas-org-communications (@tupynambalucas) ([#44](https://github.com/tupynambalucas-dev/foundation/pull/44)) ([666b555](https://github.com/tupynambalucas-dev/foundation/commit/666b55513609ce8da785e55b00901533bc5fce53))
- **identity:** rename portal worker and domain to identity-portal (@tupynambalucas) ([#42](https://github.com/tupynambalucas-dev/foundation/pull/42)) ([0f2d77c](https://github.com/tupynambalucas-dev/foundation/commit/0f2d77c56db2732b9b65923229e81e7c519e5922))
- **portal:** split identity portal into core, web, and api with live app status (@tupynambalucas) ([#31](https://github.com/tupynambalucas-dev/foundation/pull/31)) ([69843c6](https://github.com/tupynambalucas-dev/foundation/commit/69843c6e4f7be6d7b18027baff59fe6983ad621c))
- **foundation:** establish environment bounded context and promote extensions (@tupynambalucas) ([#24](https://github.com/tupynambalucas-dev/foundation/pull/24)) ([ed6c47c](https://github.com/tupynambalucas-dev/foundation/commit/ed6c47c245e28aa5007bb457e9abcc2404edbce8))
- **workstation:** align paths to org and update pr verifier tool (@tupynambalucas) ([#23](https://github.com/tupynambalucas-dev/foundation/pull/23)) ([56fc31c](https://github.com/tupynambalucas-dev/foundation/commit/56fc31c5445ff7f1bb79715b3980b113d017f67c))
- **hooks:** align lefthook header comment with foundation domain (@tupynambalucas) ([#19](https://github.com/tupynambalucas-dev/foundation/pull/19)) ([93952a4](https://github.com/tupynambalucas-dev/foundation/commit/93952a4023d78fcaf50b8a1d4b24a095a316bdb8))
- **architecture:** scaffold pnpm workspaces and ddd bounded contexts (@tupynambalucas) ([eea6047](https://github.com/tupynambalucas-dev/foundation/commit/eea604787389d12fc02495c7bf781e31e687c786))

### New Contributors

- @dependabot[bot] made their first contribution in [#41](https://github.com/tupynambalucas-dev/foundation/pull/41)

- @tupynambalucas-org-manager[bot] made their first contribution in [#1](https://github.com/tupynambalucas-dev/foundation/pull/1)

## [0.1.0] (2026-10-31)

### Features

- restructure as unified gh-tl extension suite (@tupynambalucas) ([49ae855](https://github.com/tupynambalucas-dev/foundation/commit/49ae855c7c000286ac401e0deae3b648ba669362))
- initialize gh-onboard extension (@tupynambalucas) ([531ad0d](https://github.com/tupynambalucas-dev/foundation/commit/531ad0d865b850d62f2be369cdabc3a8960449a5))

### Documentation

- set release version tag reference to v0.1.0 (@tupynambalucas) ([c4718a5](https://github.com/tupynambalucas-dev/foundation/commit/c4718a5351f55512c26b826d53dbc74a578f41c0))
- add AGENTS.md context router (@tupynambalucas) ([8a18075](https://github.com/tupynambalucas-dev/foundation/commit/8a180757d6bc44b34ad8e7167ea247cef4a17ad4))

### Code Refactoring

- modularize command structure and implement domain-specific documentation (@tupynambalucas) ([dbcba51](https://github.com/tupynambalucas-dev/foundation/commit/dbcba5164c444c6b77e1d6da556691666d96d2ed))

### New Contributors

- @tupynambalucas made their first contribution

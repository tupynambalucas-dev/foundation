# Changelog

## 1.0.0 (2027-01-01)


### Features

* **identity-portal:** add scheduled drift audit and notifications binding ([#39](https://github.com/tupynambalucas-dev/foundation/issues/39)) ([@tupynambalucas](https://github.com/tupynambalucas)) ([ce2d21a](https://github.com/tupynambalucas-dev/foundation/commit/ce2d21ac0b5f1b42d1d8bed371440da5c281cef6))
* **identity-portal:** harden Zero Trust CORS, Vite 8, Turnstile and edge security ([#37](https://github.com/tupynambalucas-dev/foundation/issues/37)) ([@tupynambalucas](https://github.com/tupynambalucas)) ([8edcf17](https://github.com/tupynambalucas-dev/foundation/commit/8edcf178091d5ce92021c5f3002829842892cb38))
* **identity:** add github-oauth apps, cloudflare idp drift audit, and iat cache ([#73](https://github.com/tupynambalucas-dev/foundation/issues/73)) ([@tupynambalucas](https://github.com/tupynambalucas)) ([53fe8f3](https://github.com/tupynambalucas-dev/foundation/commit/53fe8f34b2a5bdbf921d3157d6f27739c8cf17fe))
* **identity:** add keyless OIDC org-directory GitHub App ([#77](https://github.com/tupynambalucas-dev/foundation/issues/77)) ([@tupynambalucas](https://github.com/tupynambalucas)) ([df7944e](https://github.com/tupynambalucas-dev/foundation/commit/df7944eeb0ae51ffe4b1d4385b7d6737b6125c37))
* **identity:** add keyless OIDC org-provisioner GitHub App ([#94](https://github.com/tupynambalucas-dev/foundation/issues/94)) ([@tupynambalucas](https://github.com/tupynambalucas)) ([cb198bc](https://github.com/tupynambalucas-dev/foundation/commit/cb198bcb6f9aaf94f46531c8ee74ef1b3f707c43))
* **identity:** automate Discord GitOps reconcile and drift detection ([#49](https://github.com/tupynambalucas-dev/foundation/issues/49)) ([@tupynambalucas](https://github.com/tupynambalucas)) ([c46fc55](https://github.com/tupynambalucas-dev/foundation/commit/c46fc55d95731af694d670bf36d5d050d8c2f27e))
* **identity:** detect Discord GUILD_MEMBERS intent, team_id, and org-ops endpoint drift ([#59](https://github.com/tupynambalucas-dev/foundation/issues/59)) ([@tupynambalucas](https://github.com/tupynambalucas)) ([98dcd56](https://github.com/tupynambalucas-dev/foundation/commit/98dcd567bc9dd4d9e7b1dccae448011269c05b8a))
* **identity:** dispatch PR ready and security gate alerts to Discord via RPC ([#55](https://github.com/tupynambalucas-dev/foundation/issues/55)) ([@tupynambalucas](https://github.com/tupynambalucas)) ([131ce55](https://github.com/tupynambalucas-dev/foundation/commit/131ce55c6712c1b23dcd33fda499398975881fbb))
* **identity:** migrate to identity/core and identity/apps workspaces with keyless drift ([#79](https://github.com/tupynambalucas-dev/foundation/issues/79)) ([@tupynambalucas](https://github.com/tupynambalucas)) ([ed7a13b](https://github.com/tupynambalucas-dev/foundation/commit/ed7a13bbf805b4189373c4db083d46b0cf25d3a8))
* **identity:** modularize Discord apps and grant org-comms full authority ([#52](https://github.com/tupynambalucas-dev/foundation/issues/52)) ([@tupynambalucas](https://github.com/tupynambalucas)) ([f3bce93](https://github.com/tupynambalucas-dev/foundation/commit/f3bce931cdcb56b5d9b178a97ca44d349c99b80a))
* **identity:** register org-community and org-ops Discord app IDs ([#56](https://github.com/tupynambalucas-dev/foundation/issues/56)) ([@tupynambalucas](https://github.com/tupynambalucas)) ([0ef91f1](https://github.com/tupynambalucas-dev/foundation/commit/0ef91f13789e7a00914e242f4c3e42a80998d83b))
* **identity:** standardize gcp workspace, group sync, and opentofu iac ([#74](https://github.com/tupynambalucas-dev/foundation/issues/74)) ([@tupynambalucas](https://github.com/tupynambalucas)) ([d1fa514](https://github.com/tupynambalucas-dev/foundation/commit/d1fa5147df7eef51ef30f34e4bfa074d79a83a84))
* **identity:** support Worker secret tokens for org-community and org-ops ([#58](https://github.com/tupynambalucas-dev/foundation/issues/58)) ([@tupynambalucas](https://github.com/tupynambalucas)) ([8d62e47](https://github.com/tupynambalucas-dev/foundation/commit/8d62e472dbba350ca9cf4fa13b30d9c6229590ae))
* **identity:** unify Zod SSOT, org-* rename-proof gates, 3-file manifests, and SSG portal ([#35](https://github.com/tupynambalucas-dev/foundation/issues/35)) ([@tupynambalucas](https://github.com/tupynambalucas)) ([b3e9a68](https://github.com/tupynambalucas-dev/foundation/commit/b3e9a680c4c159ac02765995337c86b21df0833a))
* **portal:** add App-ID drift detection and Zero Trust drift UI ([#36](https://github.com/tupynambalucas-dev/foundation/issues/36)) ([@tupynambalucas](https://github.com/tupynambalucas)) ([0e07229](https://github.com/tupynambalucas-dev/foundation/commit/0e072295308881a44fcc279261df49033ac31971))
* **portal:** add build-time TypeScript app registry codegen in core ([#34](https://github.com/tupynambalucas-dev/foundation/issues/34)) ([@tupynambalucas](https://github.com/tupynambalucas)) ([339cfaf](https://github.com/tupynambalucas-dev/foundation/commit/339cfafa1a60e909ab12f4bc7d955d6e96b7f6e6))


### Bug Fixes

* **ci:** guard against renamed repo redirects and sync org-provisioner perms ([#99](https://github.com/tupynambalucas-dev/foundation/issues/99)) ([@tupynambalucas](https://github.com/tupynambalucas)) ([4595aed](https://github.com/tupynambalucas-dev/foundation/commit/4595aed61760975318ece8167425aec9f944673d))
* **identity:** clear default install link for private Discord bots ([#54](https://github.com/tupynambalucas-dev/foundation/issues/54)) ([@tupynambalucas](https://github.com/tupynambalucas)) ([b1c949a](https://github.com/tupynambalucas-dev/foundation/commit/b1c949a01429763ea640c55c47932a7403501110))
* **identity:** invoke NOTIFICATIONS.dispatchAlert directly on Workers RPC stub ([#57](https://github.com/tupynambalucas-dev/foundation/issues/57)) ([@tupynambalucas](https://github.com/tupynambalucas)) ([2c3e4f5](https://github.com/tupynambalucas-dev/foundation/commit/2c3e4f5c92e026c8b0f969e72c00eb4e4bfa99c8))
* **portal:** authenticate /api/apps/status via Guardian IAT for private org apps ([#32](https://github.com/tupynambalucas-dev/foundation/issues/32)) ([@tupynambalucas](https://github.com/tupynambalucas)) ([d84f9cf](https://github.com/tupynambalucas-dev/foundation/commit/d84f9cff9001318fe802af93d0ee319f205cac0e))


### Documentation

* **foundation:** align 3-layer bounded context AGENTS.md routers and README.md ([#33](https://github.com/tupynambalucas-dev/foundation/issues/33)) ([@tupynambalucas](https://github.com/tupynambalucas)) ([d0a40d5](https://github.com/tupynambalucas-dev/foundation/commit/d0a40d5563f0d6ec2e11a90783257acc969a24b3))
* **identity:** deepen all 9 app READMEs and subsystem catalog ([#62](https://github.com/tupynambalucas-dev/foundation/issues/62)) ([@tupynambalucas](https://github.com/tupynambalucas)) ([fe1eb75](https://github.com/tupynambalucas-dev/foundation/commit/fe1eb7595f59c85ff8814767b72d0328985eb812))
* standardize AGENTS.md context routers and sibling README.md files ([#85](https://github.com/tupynambalucas-dev/foundation/issues/85)) ([@tupynambalucas](https://github.com/tupynambalucas)) ([950192f](https://github.com/tupynambalucas-dev/foundation/commit/950192fc02e16985b551bdb27deaa2b29faf0609))


### Code Refactoring

* **foundation:** decommission broker, harden portal and gh-tl, fix CI and docs ([#64](https://github.com/tupynambalucas-dev/foundation/issues/64)) ([@tupynambalucas](https://github.com/tupynambalucas)) ([512445b](https://github.com/tupynambalucas-dev/foundation/commit/512445be2cfa250887509e6dc9bf95e0fa2c0ae4))
* **identity:** align notifications service binding and discord app ssot ([#46](https://github.com/tupynambalucas-dev/foundation/issues/46)) ([@tupynambalucas](https://github.com/tupynambalucas)) ([56ea1e4](https://github.com/tupynambalucas-dev/foundation/commit/56ea1e4741f6e616952e47f5d1b220961ec3f809))
* **identity:** rename Discord app to tupynambalucas-org-comms ([#50](https://github.com/tupynambalucas-dev/foundation/issues/50)) ([@tupynambalucas](https://github.com/tupynambalucas)) ([23ea2cd](https://github.com/tupynambalucas-dev/foundation/commit/23ea2cd6fcf1b1b8ec98f7f74f9749283b31d78b))
* **identity:** rename discord app to tupynambalucas-org-communications ([#44](https://github.com/tupynambalucas-dev/foundation/issues/44)) ([@tupynambalucas](https://github.com/tupynambalucas)) ([666b555](https://github.com/tupynambalucas-dev/foundation/commit/666b55513609ce8da785e55b00901533bc5fce53))
* **identity:** rename portal worker and domain to identity-portal ([#42](https://github.com/tupynambalucas-dev/foundation/issues/42)) ([@tupynambalucas](https://github.com/tupynambalucas)) ([0f2d77c](https://github.com/tupynambalucas-dev/foundation/commit/0f2d77c56db2732b9b65923229e81e7c519e5922))
* **portal:** split identity portal into core, web, and api with live app status ([#31](https://github.com/tupynambalucas-dev/foundation/issues/31)) ([@tupynambalucas](https://github.com/tupynambalucas)) ([69843c6](https://github.com/tupynambalucas-dev/foundation/commit/69843c6e4f7be6d7b18027baff59fe6983ad621c))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @tupynambalucas-dev/identity-apps bumped to 1.0.0
    * @tupynambalucas-dev/identity-core bumped to 1.0.0

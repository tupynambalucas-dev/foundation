# Changelog

## 1.0.0 (2027-01-01)


### Features

* **identity-portal:** add scheduled drift audit and notifications binding ([#39](https://github.com/tupynambalucas-dev/foundation/issues/39)) ([@tupynambalucas](https://github.com/tupynambalucas)) ([ce2d21a](https://github.com/tupynambalucas-dev/foundation/commit/ce2d21ac0b5f1b42d1d8bed371440da5c281cef6))
* **identity-portal:** harden Zero Trust CORS, Vite 8, Turnstile and edge security ([#37](https://github.com/tupynambalucas-dev/foundation/issues/37)) ([@tupynambalucas](https://github.com/tupynambalucas)) ([8edcf17](https://github.com/tupynambalucas-dev/foundation/commit/8edcf178091d5ce92021c5f3002829842892cb38))
* **identity:** add github-oauth apps, cloudflare idp drift audit, and iat cache ([#73](https://github.com/tupynambalucas-dev/foundation/issues/73)) ([@tupynambalucas](https://github.com/tupynambalucas)) ([53fe8f3](https://github.com/tupynambalucas-dev/foundation/commit/53fe8f34b2a5bdbf921d3157d6f27739c8cf17fe))
* **identity:** add meta provider schema support and org-meta app manifest ([#61](https://github.com/tupynambalucas-dev/foundation/issues/61)) ([@tupynambalucas](https://github.com/tupynambalucas)) ([8356eb3](https://github.com/tupynambalucas-dev/foundation/commit/8356eb35f75df2c4d10e77a36336766beea72f0c))
* **identity:** automate Discord GitOps reconcile and drift detection ([#49](https://github.com/tupynambalucas-dev/foundation/issues/49)) ([@tupynambalucas](https://github.com/tupynambalucas)) ([c46fc55](https://github.com/tupynambalucas-dev/foundation/commit/c46fc55d95731af694d670bf36d5d050d8c2f27e))
* **identity:** migrate to identity/core and identity/apps workspaces with keyless drift ([#79](https://github.com/tupynambalucas-dev/foundation/issues/79)) ([@tupynambalucas](https://github.com/tupynambalucas)) ([ed7a13b](https://github.com/tupynambalucas-dev/foundation/commit/ed7a13bbf805b4189373c4db083d46b0cf25d3a8))
* **identity:** record org-comms app ID and add 1-click Discord install ([#51](https://github.com/tupynambalucas-dev/foundation/issues/51)) ([@tupynambalucas](https://github.com/tupynambalucas)) ([c0a268a](https://github.com/tupynambalucas-dev/foundation/commit/c0a268ad38eafebb45c72decd168b08e475e2c28))
* **identity:** unify Zod SSOT, org-* rename-proof gates, 3-file manifests, and SSG portal ([#35](https://github.com/tupynambalucas-dev/foundation/issues/35)) ([@tupynambalucas](https://github.com/tupynambalucas)) ([b3e9a68](https://github.com/tupynambalucas-dev/foundation/commit/b3e9a680c4c159ac02765995337c86b21df0833a))
* **portal:** add App-ID drift detection and Zero Trust drift UI ([#36](https://github.com/tupynambalucas-dev/foundation/issues/36)) ([@tupynambalucas](https://github.com/tupynambalucas)) ([0e07229](https://github.com/tupynambalucas-dev/foundation/commit/0e072295308881a44fcc279261df49033ac31971))
* **portal:** add build-time TypeScript app registry codegen in core ([#34](https://github.com/tupynambalucas-dev/foundation/issues/34)) ([@tupynambalucas](https://github.com/tupynambalucas)) ([339cfaf](https://github.com/tupynambalucas-dev/foundation/commit/339cfafa1a60e909ab12f4bc7d955d6e96b7f6e6))


### Bug Fixes

* **identity:** remove deprecated baseUrl from portal web tsconfigs ([#75](https://github.com/tupynambalucas-dev/foundation/issues/75)) ([@tupynambalucas](https://github.com/tupynambalucas)) ([4a66d14](https://github.com/tupynambalucas-dev/foundation/commit/4a66d1438517b5185b93f181ed3c5c6970ba6a9f))
* **portal:** use relative ./src/* paths for TypeScript 6 compliance ([#70](https://github.com/tupynambalucas-dev/foundation/issues/70)) ([@tupynambalucas](https://github.com/tupynambalucas)) ([544a553](https://github.com/tupynambalucas-dev/foundation/commit/544a553f16bc6aad0c59d8f5ebbdd76d07e79cbb))


### Documentation

* **foundation:** align 3-layer bounded context AGENTS.md routers and README.md ([#33](https://github.com/tupynambalucas-dev/foundation/issues/33)) ([@tupynambalucas](https://github.com/tupynambalucas)) ([d0a40d5](https://github.com/tupynambalucas-dev/foundation/commit/d0a40d5563f0d6ec2e11a90783257acc969a24b3))
* **identity:** deepen all 9 app READMEs and subsystem catalog ([#62](https://github.com/tupynambalucas-dev/foundation/issues/62)) ([@tupynambalucas](https://github.com/tupynambalucas)) ([fe1eb75](https://github.com/tupynambalucas-dev/foundation/commit/fe1eb7595f59c85ff8814767b72d0328985eb812))
* standardize AGENTS.md context routers and sibling README.md files ([#85](https://github.com/tupynambalucas-dev/foundation/issues/85)) ([@tupynambalucas](https://github.com/tupynambalucas)) ([950192f](https://github.com/tupynambalucas-dev/foundation/commit/950192fc02e16985b551bdb27deaa2b29faf0609))


### Code Refactoring

* **foundation:** decommission broker, harden portal and gh-tl, fix CI and docs ([#64](https://github.com/tupynambalucas-dev/foundation/issues/64)) ([@tupynambalucas](https://github.com/tupynambalucas)) ([512445b](https://github.com/tupynambalucas-dev/foundation/commit/512445be2cfa250887509e6dc9bf95e0fa2c0ae4))
* **identity:** rename portal worker and domain to identity-portal ([#42](https://github.com/tupynambalucas-dev/foundation/issues/42)) ([@tupynambalucas](https://github.com/tupynambalucas)) ([0f2d77c](https://github.com/tupynambalucas-dev/foundation/commit/0f2d77c56db2732b9b65923229e81e7c519e5922))
* **portal:** split identity portal into core, web, and api with live app status ([#31](https://github.com/tupynambalucas-dev/foundation/issues/31)) ([@tupynambalucas](https://github.com/tupynambalucas)) ([69843c6](https://github.com/tupynambalucas-dev/foundation/commit/69843c6e4f7be6d7b18027baff59fe6983ad621c))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @tupynambalucas-dev/identity-apps bumped to 1.0.0
    * @tupynambalucas-dev/identity-core bumped to 1.0.0

# Changelog

## [1.2.0](https://github.com/tupynambalucas-dev/foundation/compare/v1.1.0...v1.2.0) (2027-01-01)


### Features

* **distributions:** configure zsh+starship/bash shells and clean CI workflows ([@tupynambalucas](https://github.com/tupynambalucas)) ([5f05180](https://github.com/tupynambalucas-dev/foundation/commit/5f051800d88e17e29401acce37de61616987a8d3))


### Code Refactoring

* **workspace:** remove non-Node package.json shims and use native Release Please types ([#111](https://github.com/tupynambalucas-dev/foundation/issues/111)) ([@tupynambalucas](https://github.com/tupynambalucas)) ([97ebcfe](https://github.com/tupynambalucas-dev/foundation/commit/97ebcfe58eabc07b3b3cd905654c602e667b2ae3))

## [1.1.0](https://github.com/tupynambalucas-dev/foundation/compare/v1.0.0...v1.1.0) (2027-01-01)


### Features

* **distributions:** restructure WSL2 flavors with Buildx Bake and os-common ([#108](https://github.com/tupynambalucas-dev/foundation/issues/108)) ([@tupynambalucas](https://github.com/tupynambalucas)) ([3d24b9a](https://github.com/tupynambalucas-dev/foundation/commit/3d24b9a7506386bb1d00630412c437be82ace555))


### Bug Fixes

* **release:** match GoReleaser Binary format in artifacts.json and guard /etc/resolv.conf ([#106](https://github.com/tupynambalucas-dev/foundation/issues/106)) ([@tupynambalucas](https://github.com/tupynambalucas)) ([b3ea87a](https://github.com/tupynambalucas-dev/foundation/commit/b3ea87aa2c453f896f74324943e2f099db110718))

## 1.0.0 (2027-01-01)


### Features

* **architecture:** ddd bounded contexts, universal go cli and pnpm workspaces ([@tupynambalucas](https://github.com/tupynambalucas)) ([d489391](https://github.com/tupynambalucas-dev/foundation/commit/d489391b057d2d8f82db58f10c406afe9aef5cbd))
* **foundation:** upgrade WSL2 distros, add antigravity-home, upstream mirrors, and Go v2 tooling ([#86](https://github.com/tupynambalucas-dev/foundation/issues/86)) ([@tupynambalucas](https://github.com/tupynambalucas)) ([fe4e4d8](https://github.com/tupynambalucas-dev/foundation/commit/fe4e4d8f8eba6a06928d345b4fc03d33a4fb3730))
* **tooling:** replace Makefile with cross-platform Taskfile.yml and ship task CLI ([#93](https://github.com/tupynambalucas-dev/foundation/issues/93)) ([@tupynambalucas](https://github.com/tupynambalucas)) ([805194d](https://github.com/tupynambalucas-dev/foundation/commit/805194dab7686b02ea86dea4a6eec930acc635ae))
* **workstation:** bake official cf CLI into WSL2 base and host verify ([#47](https://github.com/tupynambalucas-dev/foundation/issues/47)) ([@tupynambalucas](https://github.com/tupynambalucas)) ([c566f82](https://github.com/tupynambalucas-dev/foundation/commit/c566f82aed75721232365a2f2b53badc01cb7aac))


### Bug Fixes

* **cli:** track host readiness domain and resolve shellcheck warnings ([@tupynambalucas](https://github.com/tupynambalucas)) ([3af302b](https://github.com/tupynambalucas-dev/foundation/commit/3af302b559d10faa45b330ffc564d7928f4a5562))


### Documentation

* **agents:** add Commands-First blocks to remaining foundation routers ([#63](https://github.com/tupynambalucas-dev/foundation/issues/63)) ([@tupynambalucas](https://github.com/tupynambalucas)) ([e22a8e6](https://github.com/tupynambalucas-dev/foundation/commit/e22a8e6345e523a2d53c15610f5e8a293dbee926))
* **agents:** align foundation AGENTS.md routers with 2026 standard ([#92](https://github.com/tupynambalucas-dev/foundation/issues/92)) ([@tupynambalucas](https://github.com/tupynambalucas)) ([447fd1e](https://github.com/tupynambalucas-dev/foundation/commit/447fd1e6f10b2235ed1f0f4bc5c2c16a79fcbdcf))
* **foundation:** align 3-layer bounded context AGENTS.md routers and README.md ([#33](https://github.com/tupynambalucas-dev/foundation/issues/33)) ([@tupynambalucas](https://github.com/tupynambalucas)) ([d0a40d5](https://github.com/tupynambalucas-dev/foundation/commit/d0a40d5563f0d6ec2e11a90783257acc969a24b3))
* **references:** establish diataxis hub and realign context routers ([@tupynambalucas](https://github.com/tupynambalucas)) ([ae98355](https://github.com/tupynambalucas-dev/foundation/commit/ae98355d8e57b801669a06d75b0c59e261619b35))
* **references:** establish diataxis hub and realign context routers ([@tupynambalucas](https://github.com/tupynambalucas)) ([1f9d2ef](https://github.com/tupynambalucas-dev/foundation/commit/1f9d2efc4994b49f6c65d22de364bbf9033593ec))
* standardize AGENTS.md context routers and sibling README.md files ([#85](https://github.com/tupynambalucas-dev/foundation/issues/85)) ([@tupynambalucas](https://github.com/tupynambalucas)) ([950192f](https://github.com/tupynambalucas-dev/foundation/commit/950192fc02e16985b551bdb27deaa2b29faf0609))


### Code Refactoring

* **architecture:** scaffold pnpm workspaces and ddd bounded contexts ([@tupynambalucas](https://github.com/tupynambalucas)) ([eea6047](https://github.com/tupynambalucas-dev/foundation/commit/eea604787389d12fc02495c7bf781e31e687c786))
* **distributions:** consolidate virtualization into distributions/host and align ts 6.0.3 ([#91](https://github.com/tupynambalucas-dev/foundation/issues/91)) ([@tupynambalucas](https://github.com/tupynambalucas)) ([34b0aa5](https://github.com/tupynambalucas-dev/foundation/commit/34b0aa5cd3668440e041fb1de81fb79c2bbfb4b6))
* **foundation:** decommission broker, harden portal and gh-tl, fix CI and docs ([#64](https://github.com/tupynambalucas-dev/foundation/issues/64)) ([@tupynambalucas](https://github.com/tupynambalucas)) ([512445b](https://github.com/tupynambalucas-dev/foundation/commit/512445be2cfa250887509e6dc9bf95e0fa2c0ae4))
* **workstation:** align paths to org and update pr verifier tool ([#23](https://github.com/tupynambalucas-dev/foundation/issues/23)) ([@tupynambalucas](https://github.com/tupynambalucas)) ([56fc31c](https://github.com/tupynambalucas-dev/foundation/commit/56fc31c5445ff7f1bb79715b3980b113d017f67c))

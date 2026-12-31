SHELL := bash
.SHELLFLAGS := -eu -o pipefail -c
.DEFAULT_GOAL := help

GO_MODULES := extensions/gh-tl extensions/gh-ssh
DISTRO_SCRIPTS := \
	distributions/shared/oobe-common.sh \
	distributions/shared/systemd-mask.sh \
	distributions/shared/wsl-share-projects.sh \
	distributions/base/etc/oobe.sh \
	distributions/cluster/etc/oobe.sh \
	distributions/home/etc/oobe.sh \
	distributions/home/etc/home-add-user.sh

.PHONY: help go-lint go-test go-build distro-lint distro-build release-snapshot upstream-sync upstream-setup upstream-update upstream-overview

help: ## Show available foundation polyglot targets
	@awk 'BEGIN {FS = ":.*## "} /^[a-zA-Z0-9_-]+:.*## / {printf "  \033[36m%-20s\033[0m %s\n", $$1, $$2}' $(MAKEFILE_LIST)

go-lint: ## Run golangci-lint v2 and go vet across gh-tl and gh-ssh
	@for mod in $(GO_MODULES); do \
		echo "=== go-lint: $$mod ==="; \
		(cd "$$mod" && go vet ./... && golangci-lint run --config "$$(pwd)/../../.golangci.yml" ./...); \
	done

go-test: ## Run Go unit tests with race detector across gh-tl and gh-ssh
	@for mod in $(GO_MODULES); do \
		echo "=== go-test: $$mod ==="; \
		(cd "$$mod" && go test -race -v ./...); \
	done

go-build: ## Build gh-tl and gh-ssh binaries locally
	@mkdir -p output
	@(cd extensions/gh-tl && go build -trimpath -o ../../output/gh-tl ./cmd/tl)
	@(cd extensions/gh-ssh && go build -trimpath -o ../../output/gh-ssh ./cmd/gh-ssh)

distro-lint: ## Validate WSL2 DistributionInfo.json, Terminal JSON fragments, and ShellCheck scripts
	pnpm --filter @tupynambalucas-dev/foundation-distributions lint
	jq empty distributions/catalog/DistributionInfo.json
	jq empty distributions/base/assets/terminal-profile.json
	jq empty distributions/cluster/assets/terminal-profile.json
	jq empty distributions/home/assets/terminal-profile.json
	shellcheck $(DISTRO_SCRIPTS)

distro-build: ## Build all 3 WSL2 .wsl archives locally via Docker Buildx
	@mkdir -p output
	docker buildx build -f distributions/base/Dockerfile --target rootfs -t tupynambalucas-dev-base:latest --load .
	docker buildx build -f distributions/base/Dockerfile --target rootfs --output type=tar,dest=output/tupynambalucas-dev.tar .
	gzip -9 -f output/tupynambalucas-dev.tar
	mv output/tupynambalucas-dev.tar.gz output/tupynambalucas-dev.wsl
	docker buildx build -f distributions/cluster/Dockerfile --build-arg BASE_IMAGE=tupynambalucas-dev-base:latest --target rootfs --output type=tar,dest=output/tupynambalucas-dev-cluster.tar .
	gzip -9 -f output/tupynambalucas-dev-cluster.tar
	mv output/tupynambalucas-dev-cluster.tar.gz output/tupynambalucas-dev-cluster.wsl
	docker buildx build -f distributions/home/Dockerfile --target rootfs --output type=tar,dest=output/antigravity-home.tar .
	gzip -9 -f output/antigravity-home.tar
	mv output/antigravity-home.tar.gz output/antigravity-home.wsl

release-snapshot: ## Test GoReleaser v2 cross-compilation and cli-checksums.txt locally
	goreleaser release --snapshot --clean

upstream-sync: ## Clone read-only Microsoft WSL and Terminal upstream mirrors
	mani -c upstream/mani.yaml sync --parallel

upstream-setup: ## Enforce pushurl=DISABLED and sparse-checkout on upstream mirrors
	mani -c upstream/mani.yaml run setup

upstream-update: ## Update cloned upstream mirrors to latest upstream HEAD
	mani -c upstream/mani.yaml run update

upstream-overview: ## Display overview table of cloned upstream mirrors
	mani -c upstream/mani.yaml run overview

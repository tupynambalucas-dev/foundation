# Building and Testing Custom WSL2 Distributions

Step-by-step tutorial for compiling, compressing, verifying, and installing `tupynambalucas-dev` (`base`) and `tupynambalucas-dev-cluster` (`cluster`) `.wsl` archives locally from `tupynambalucas-dev/foundation`.

---

## 1. Build and Load the Base Image (`ubuntu:26.04`)

Always load `tupynambalucas-dev-base:latest` into the local Docker daemon before building `cluster`, because `distributions/cluster/Dockerfile` extends `FROM ${BASE_IMAGE}`:

```bash
mkdir -p output

docker buildx build -f distributions/base/Dockerfile \
  --target rootfs \
  -t tupynambalucas-dev-base:latest \
  --load .

docker buildx build -f distributions/base/Dockerfile \
  --target rootfs \
  --output type=tar,dest=output/tupynambalucas-dev.tar .

gzip -9 -f output/tupynambalucas-dev.tar
mv output/tupynambalucas-dev.tar.gz output/tupynambalucas-dev.wsl
```

## 2. Build and Package the Cluster Image (`k3d`)

```bash
docker buildx build -f distributions/cluster/Dockerfile \
  --build-arg BASE_IMAGE=tupynambalucas-dev-base:latest \
  --target rootfs \
  --output type=tar,dest=output/tupynambalucas-dev-cluster.tar .

gzip -9 -f output/tupynambalucas-dev-cluster.tar
mv output/tupynambalucas-dev-cluster.tar.gz output/tupynambalucas-dev-cluster.wsl
```

## 3. Compute Digests and Test Locally

```powershell
$sha = "0x" + (Get-FileHash output\tupynambalucas-dev.wsl -Algorithm SHA256).Hash.ToLower()
gh tl distro install tupynambalucas-dev --from-file output\tupynambalucas-dev.wsl --sha256 $sha
```

To test catalog resolution via a local `DistributionInfo.json` file, run:

```powershell
gh tl host prepare --local-manifest distributions\catalog\DistributionInfo.json --skip-wslconfig --skip-wallpaper
# When finished testing:
gh tl host prepare --clear-override --skip-wslconfig --skip-wallpaper
```

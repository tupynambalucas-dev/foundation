# Provisioning a Local Kubernetes Cluster (`k3d`) in WSL2

How-to guide for running `k3d-hub` and `k3d-corporate` Kubernetes topologies inside `tupynambalucas-dev-cluster`.

---

## Pre-Installed Toolchain & Kernel Tuning

`tupynambalucas-dev-cluster` (`distributions/cluster/Dockerfile`) extends `tupynambalucas-dev-base:latest` with:

- Always-on `docker.service` and `containerd.service`.
- Pre-installed `k3d`, `kubectl`, `helm`, `skaffold`, and `kubeseal`.
- Persistent kernel sysctl tuning in `/etc/sysctl.d/99-kubernetes.conf`:
  - `fs.inotify.max_user_watches = 1048576`
  - `fs.inotify.max_user_instances = 8192`
  - `vm.max_map_count = 262144`
  - `net.ipv4.ip_forward = 1`
  - `net.bridge.bridge-nf-call-iptables = 1`
  - `net.bridge.bridge-nf-call-ip6tables = 1`

## Creating Local `k3d` Clusters

```bash
# Verify Docker daemon and k3d inside tupynambalucas-dev-cluster
docker info
k3d version

# Create isolated k3d clusters matching platform/k8s/skaffold.{hub,corporate}.yaml
k3d cluster create hub --agents 1 --port "8080:80@loadbalancer"
k3d cluster create corporate --agents 1 --port "8081:80@loadbalancer"

kubectl config get-contexts
```

From `platform/`, launch development overlays via Skaffold (`pnpm infra:dev`).

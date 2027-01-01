group "default" {
  targets = ["development", "cluster", "ai"]
}

target "os-common" {
  context    = "."
  dockerfile = "distributions/shared/Dockerfile"
  target     = "os-common"
}

target "development" {
  context    = "."
  dockerfile = "distributions/flavors/development/Dockerfile"
  target     = "rootfs"
  contexts = {
    common = "target:os-common"
  }
  output = ["type=tar,dest=output/tupynambalucas-development.tar"]
}

target "cluster" {
  context    = "."
  dockerfile = "distributions/flavors/cluster/Dockerfile"
  target     = "rootfs"
  contexts = {
    common = "target:os-common"
  }
  output = ["type=tar,dest=output/tupynambalucas-cluster.tar"]
}

target "ai" {
  context    = "."
  dockerfile = "distributions/flavors/ai/Dockerfile"
  target     = "rootfs"
  output = ["type=tar,dest=output/tupynambalucas-ai.tar"]
}

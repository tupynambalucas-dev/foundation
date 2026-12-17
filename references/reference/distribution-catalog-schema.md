# Distribution Catalog Schema (`ModernDistributions`)

Authoritative schema reference for [`distributions/catalog/DistributionInfo.json`](../../distributions/catalog/DistributionInfo.json), conforming to Microsoft WSL 2.4.4+ / 3.0+ `ModernDistributions` specification.

---

## Authoritative Structure

```json
{
  "ModernDistributions": {
    "tupynambalucas-dev": [
      {
        "Name": "tupynambalucas-dev-26.04",
        "FriendlyName": "tupynambalucas-dev (Ubuntu 26.04 LTS Developer Workstation)",
        "Default": true,
        "Amd64Url": {
          "Url": "https://github.com/tupynambalucas-dev/foundation/releases/latest/download/tupynambalucas-dev.wsl",
          "Sha256": "0x<64-char-hex-stamped-by-release-workflow>"
        }
      }
    ],
    "tupynambalucas-dev-cluster": [
      {
        "Name": "tupynambalucas-dev-cluster-26.04",
        "FriendlyName": "tupynambalucas-dev-cluster (Ubuntu 26.04 LTS Kubernetes Engine k3d)",
        "Default": true,
        "Amd64Url": {
          "Url": "https://github.com/tupynambalucas-dev/foundation/releases/latest/download/tupynambalucas-dev-cluster.wsl",
          "Sha256": "0x<64-char-hex-stamped-by-release-workflow>"
        }
      }
    ]
  }
}
```

## Mandatory Invariants

1. **Archive URL Origin**: All production URLs MUST target `https://github.com/tupynambalucas-dev/foundation/releases/latest/download/`.
2. **Cryptographic Digest**: `.github/workflows/release.yml` stamps exact `0x`-prefixed SHA-256 digests of the gzip-compressed `.wsl` archives into `output/DistributionInfo.json` on every tagged release.
3. **Terminal Profile Separation (WSL Issue `#13323`)**: Windows Terminal fragment profiles live inside `/usr/lib/wsl/terminal-profile.json` (strict RFC 8259 JSON, zero comments, never setting `"startingDirectory"`).

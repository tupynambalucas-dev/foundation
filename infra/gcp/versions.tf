terraform {
  required_version = ">= 1.10.0"

  required_providers {
    google = {
      source  = "hashicorp/google"
      version = "~> 6.0"
    }
    google-beta = {
      source  = "hashicorp/google-beta"
      version = "~> 6.0"
    }
  }

  # Zero-cost state backend on Cloudflare R2 with native S3 object lockfile (no DynamoDB / no GCP billing required).
  # Pass endpoint and R2 credentials via CI env vars: AWS_ENDPOINT_URL_S3, AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY.
  backend "s3" {
    bucket                      = "tupynambalucas-iac-state"
    key                         = "foundation/gcp/terraform.tfstate"
    region                      = "auto"
    use_lockfile                = true
    skip_credentials_validation = true
    skip_metadata_api_check     = true
    skip_region_validation      = true
    skip_requesting_account_id  = true
    skip_s3_checksum            = true
  }
}

provider "google" {
  default_labels = {
    managed-by = "opentofu"
    repository = "foundation"
  }
}

provider "google-beta" {
  default_labels = {
    managed-by = "opentofu"
    repository = "foundation"
  }
}

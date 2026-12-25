variable "org_id" {
  description = "Google Cloud Organization numeric ID for tupynambalucas.dev."
  type        = string
  default     = "530268058180"
}

variable "domain" {
  description = "Primary Cloud Identity domain."
  type        = string
  default     = "tupynambalucas.dev"
}

variable "customer_id" {
  description = "Cloud Identity Directory Customer ID."
  type        = string
  default     = "C01yqweao"
}

variable "github_org" {
  description = "GitHub organization slug."
  type        = string
  default     = "tupynambalucas-dev"
}

variable "foundation_repo" {
  description = "GitHub repository authorized for Workload Identity Federation."
  type        = string
  default     = "tupynambalucas-dev/foundation"
}

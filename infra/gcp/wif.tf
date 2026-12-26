# Keyless GitHub Actions Workload Identity Federation (OIDC) and Foundation Service Accounts.

resource "google_iam_workload_identity_pool" "github_actions" {
  project                   = google_project.sso.project_id
  workload_identity_pool_id = "github-actions"
  display_name              = "GitHub Actions OIDC"
}

resource "google_iam_workload_identity_pool_provider" "github_oidc" {
  project                            = google_project.sso.project_id
  workload_identity_pool_id          = google_iam_workload_identity_pool.github_actions.workload_identity_pool_id
  workload_identity_pool_provider_id = "github-oidc"
  display_name                       = "GitHub Actions OIDC Provider"

  attribute_mapping = {
    "google.subject"                = "assertion.sub"
    "attribute.repository"          = "assertion.repository"
    "attribute.repository_id"       = "assertion.repository_id"
    "attribute.repository_owner_id" = "assertion.repository_owner_id"
    "attribute.ref"                 = "assertion.ref"
    "attribute.workflow_ref"        = "assertion.job_workflow_ref"
    "attribute.event_name"          = "assertion.event_name"
    "attribute.actor"               = "assertion.actor"
  }

  # Lock trust to immutable numeric GitHub owner + repository IDs (rename/transfer-proof).
  attribute_condition = "assertion.repository_owner_id == '${var.github_org_id}' && assertion.repository_id == '${var.foundation_repo_id}'"

  oidc {
    issuer_uri = "https://token.actions.githubusercontent.com"
  }
}

resource "google_service_account" "identity_group_sync" {
  project      = google_project.sso.project_id
  account_id   = "identity-group-sync"
  display_name = "Identity Group Sync (GitOps OIDC)"
  description  = "Keyless GitHub Actions OIDC reconciler for Cloud Identity Groups (Groups Administrator, no DWD)"
}

resource "google_service_account" "iac_foundation_plan" {
  project      = google_project.sso.project_id
  account_id   = "iac-foundation-plan"
  display_name = "OpenTofu Foundation Plan (Read-Only)"
  description  = "Keyless GitHub Actions OIDC SA for PR tofu plan and daily drift checks"
}

resource "google_service_account" "iac_foundation_apply" {
  project      = google_project.sso.project_id
  account_id   = "iac-foundation-apply"
  display_name = "OpenTofu Foundation Apply (Main-Only)"
  description  = "Keyless GitHub Actions OIDC SA locked to gcp-iac.yml on refs/heads/main for tofu apply"
}

resource "google_service_account" "org_workspace" {
  project      = google_project.workspace.project_id
  account_id   = "org-workspace"
  display_name = "Org Workspace Automation"
  description  = "Service Account for agent-mesh gwork, appsheet, and Workspace automations"
}

# WIF bindings: group-sync & plan = immutable repository_id; apply = strictly gcp-iac.yml on refs/heads/main.
resource "google_service_account_iam_member" "wif_identity_group_sync" {
  service_account_id = google_service_account.identity_group_sync.name
  role               = "roles/iam.workloadIdentityUser"
  member             = "principalSet://iam.googleapis.com/${google_iam_workload_identity_pool.github_actions.name}/attribute.repository_id/${var.foundation_repo_id}"
  depends_on         = [google_iam_workload_identity_pool_provider.github_oidc]
}

resource "google_service_account_iam_member" "wif_iac_plan" {
  service_account_id = google_service_account.iac_foundation_plan.name
  role               = "roles/iam.workloadIdentityUser"
  member             = "principalSet://iam.googleapis.com/${google_iam_workload_identity_pool.github_actions.name}/attribute.repository_id/${var.foundation_repo_id}"
  depends_on         = [google_iam_workload_identity_pool_provider.github_oidc]
}

resource "google_service_account_iam_member" "wif_iac_apply_main_only" {
  service_account_id = google_service_account.iac_foundation_apply.name
  role               = "roles/iam.workloadIdentityUser"
  member             = "principalSet://iam.googleapis.com/${google_iam_workload_identity_pool.github_actions.name}/attribute.workflow_ref/${var.foundation_repo}/.github/workflows/gcp-iac.yml@refs/heads/main"
  depends_on         = [google_iam_workload_identity_pool_provider.github_oidc]
}

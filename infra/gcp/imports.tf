# Declarative OpenTofu import blocks adopting all live GCP resources provisioned via gcloud bootstrap.
# Zero-downtime state adoption on first `tofu apply`.

import {
  to = google_folder.foundation
  id = "folders/488236742046"
}

import {
  to = google_folder.platform
  id = "folders/952275142848"
}

import {
  to = google_folder.ecosystem
  id = "folders/96466563745"
}

import {
  to = google_folder.sandbox
  id = "folders/712572676859"
}

import {
  to = google_folder.ecosystem_commercial
  id = "folders/1073886842440"
}

import {
  to = google_folder.ecosystem_clients
  id = "folders/923155213706"
}

import {
  to = google_folder.ecosystem_internal_oss
  id = "folders/893172653021"
}

import {
  to = google_project.sso
  id = "projects/tupynambalucas-sso"
}

import {
  to = google_project.workspace
  id = "projects/tupynambalucas-workspace"
}

import {
  to = google_iam_workload_identity_pool.github_actions
  id = "projects/tupynambalucas-sso/locations/global/workloadIdentityPools/github-actions"
}

import {
  to = google_iam_workload_identity_pool_provider.github_oidc
  id = "projects/tupynambalucas-sso/locations/global/workloadIdentityPools/github-actions/providers/github-oidc"
}

import {
  to = google_service_account.identity_group_sync
  id = "projects/tupynambalucas-sso/serviceAccounts/identity-group-sync@tupynambalucas-sso.iam.gserviceaccount.com"
}

import {
  to = google_service_account.iac_foundation_plan
  id = "projects/tupynambalucas-sso/serviceAccounts/iac-foundation-plan@tupynambalucas-sso.iam.gserviceaccount.com"
}

import {
  to = google_service_account.iac_foundation_apply
  id = "projects/tupynambalucas-sso/serviceAccounts/iac-foundation-apply@tupynambalucas-sso.iam.gserviceaccount.com"
}

import {
  to = google_service_account.org_workspace
  id = "projects/tupynambalucas-workspace/serviceAccounts/org-workspace@tupynambalucas-workspace.iam.gserviceaccount.com"
}

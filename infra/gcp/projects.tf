# Standardized foundation projects (prefix tupynambalucas-, zero -dev suffix).

resource "google_project" "sso" {
  name            = "tupynambalucas-sso"
  project_id      = "tupynambalucas-sso"
  folder_id       = google_folder.foundation.folder_id
  deletion_policy = "PREVENT"
}

resource "google_project" "workspace" {
  name            = "tupynambalucas-workspace"
  project_id      = "tupynambalucas-workspace"
  folder_id       = google_folder.foundation.folder_id
  deletion_policy = "PREVENT"
}

locals {
  sso_apis = toset([
    "admin.googleapis.com",
    "cloudidentity.googleapis.com",
    "iam.googleapis.com",
    "iamcredentials.googleapis.com",
    "sts.googleapis.com",
  ])

  workspace_apis = toset([
    "drive.googleapis.com",
    "docs.googleapis.com",
    "sheets.googleapis.com",
  ])
}

resource "google_project_service" "sso_apis" {
  for_each           = local.sso_apis
  project            = google_project.sso.project_id
  service            = each.value
  disable_on_destroy = false
}

resource "google_project_service" "workspace_apis" {
  for_each           = local.workspace_apis
  project            = google_project.workspace.project_id
  service            = each.value
  disable_on_destroy = false
}

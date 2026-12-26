# Group-based Organization & Folder IAM bindings (zero individual user bindings).

locals {
  org_group_bindings = flatten([
    for group, roles in {
      "gcp-org-admins@${var.domain}" = [
        "roles/resourcemanager.organizationAdmin",
        "roles/resourcemanager.folderAdmin",
        "roles/resourcemanager.projectCreator",
        "roles/resourcemanager.projectMover",
        "roles/orgpolicy.policyAdmin",
      ]
      "gcp-billing-admins@${var.domain}" = [
        "roles/billing.admin",
        "roles/billing.creator",
      ]
      "gcp-security-auditors@${var.domain}" = [
        "roles/iam.securityReviewer",
        "roles/cloudasset.viewer",
        "roles/logging.viewer",
      ]
      } : [
      for role in roles : {
        key    = "${group}::${role}"
        member = "group:${group}"
        role   = role
      }
    ]
  ])

  iac_plan_roles = toset([
    "roles/browser",
    "roles/iam.securityReviewer",
    "roles/orgpolicy.policyViewer",
    "roles/cloudasset.viewer",
    "roles/serviceusage.serviceUsageViewer",
  ])

  iac_apply_roles = toset([
    "roles/resourcemanager.organizationAdmin",
    "roles/resourcemanager.folderAdmin",
    "roles/resourcemanager.projectCreator",
    "roles/resourcemanager.projectMover",
    "roles/orgpolicy.policyAdmin",
    "roles/iam.workloadIdentityPoolAdmin",
    "roles/iam.serviceAccountAdmin",
    "roles/serviceusage.serviceUsageAdmin",
  ])
}

resource "google_organization_iam_member" "groups" {
  for_each = { for b in local.org_group_bindings : b.key => b }
  org_id   = var.org_id
  role     = each.value.role
  member   = each.value.member
}

resource "google_organization_iam_member" "iac_plan" {
  for_each = local.iac_plan_roles
  org_id   = var.org_id
  role     = each.value
  member   = "serviceAccount:${google_service_account.iac_foundation_plan.email}"
}

resource "google_organization_iam_member" "iac_apply" {
  for_each = local.iac_apply_roles
  org_id   = var.org_id
  role     = each.value
  member   = "serviceAccount:${google_service_account.iac_foundation_apply.email}"
}

resource "google_project_iam_member" "iac_plan_wif_viewer" {
  project = google_project.sso.project_id
  role    = "roles/iam.workloadIdentityPoolViewer"
  member  = "serviceAccount:${google_service_account.iac_foundation_plan.email}"
}

resource "google_folder_iam_member" "sandbox_developers" {
  folder = google_folder.sandbox.name
  role   = "roles/resourcemanager.projectCreator"
  member = "group:gcp-developers@${var.domain}"
}

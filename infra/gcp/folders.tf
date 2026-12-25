# DDD Bounded-Context Standard Folders under tupynambalucas.dev (org 530268058180).

resource "google_folder" "foundation" {
  display_name = "foundation"
  parent       = "organizations/${var.org_id}"
}

resource "google_folder" "platform" {
  display_name = "platform"
  parent       = "organizations/${var.org_id}"
}

resource "google_folder" "ecosystem" {
  display_name = "ecosystem"
  parent       = "organizations/${var.org_id}"
}

resource "google_folder" "sandbox" {
  display_name = "sandbox"
  parent       = "organizations/${var.org_id}"
}

resource "google_folder" "ecosystem_commercial" {
  display_name = "commercial"
  parent       = google_folder.ecosystem.name
}

resource "google_folder" "ecosystem_clients" {
  display_name = "clients"
  parent       = google_folder.ecosystem.name
}

resource "google_folder" "ecosystem_internal_oss" {
  display_name = "internal-oss"
  parent       = google_folder.ecosystem.name
}

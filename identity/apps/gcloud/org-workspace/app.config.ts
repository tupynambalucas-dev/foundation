import { defineApp } from '@tupynambalucas-dev/identity-core';

export default defineApp({
  slug: 'org-workspace',
  provider: 'gcloud',
  scope: 'org',
  summary:
    'Organizational Google Workspace and MCP operations platform powering 1NF AppSheet, Google Docs/Sheets automation, and scoped Google MCP tools via Service Account.',
  config: {
    app_name: 'tupynambalucas-org-workspace',
    client_type: 'service-account',
    project_id: 'tupynambalucas-workspace',
    support_email: 'support@tupynambalucas.dev',
    enabled_apis: ['drive.googleapis.com', 'sheets.googleapis.com', 'docs.googleapis.com'],
    identities: {
      service_account: {
        account_id: 'org-workspace',
        email: 'org-workspace@tupynambalucas-workspace.iam.gserviceaccount.com',
        consumers: ['agent-mesh/gwork', 'agent-mesh/appsheet', 'agent-mesh/gcp'],
      },
    },
    branding: {
      homepage_url: 'https://identity-portal.tupynambalucas.dev/apps/org-workspace',
      privacy_policy_url: 'https://identity-portal.tupynambalucas.dev/privacy',
      terms_of_service_url: 'https://identity-portal.tupynambalucas.dev/terms',
      authorized_domains: ['tupynambalucas.dev'],
    },
    scopes: [
      {
        scope: 'https://www.googleapis.com/auth/drive.file',
        description:
          'Scoped management of organizational folders and files created or opened by Workspace automations.',
        required: true,
      },
      {
        scope: 'https://www.googleapis.com/auth/spreadsheets',
        description:
          'Read and write access to Google Sheets for 1NF relational AppSheet backend synthesis.',
        required: true,
      },
      {
        scope: 'https://www.googleapis.com/auth/documents',
        description:
          'Read and write access to Google Docs for architectural specification publication.',
        required: true,
      },
    ],
  },
  portal: {
    order: 5,
    displayProvider: 'workspace',
    tier: 'Service Account',
    displayName: 'tupynambalucas-org-workspace',
    landingUrl: '/apps/org-workspace',
    page: {
      subtitle: 'Google Cloud Workspace & MCP Operations Platform (Service Account)',
      identityType: 'Organizational Google Cloud Identity (tupynambalucas-workspace)',
      highlights: [
        {
          title: 'Workspace & AppSheet Automation (1NF)',
          description:
            'Dedicated Service Account powering agent-mesh gwork and appsheet plugins for 1NF spreadsheet synthesis and corporate Google Docs.',
        },
        {
          title: 'Official Google MCP Operations Hub',
          description:
            'Hosts scoped Google Cloud and Workspace MCP operational quotas under the foundation folder, isolated from Tier-0 SSO.',
        },
        {
          title: 'Limited Use Compliance',
          description:
            'No data obtained via Google APIs is shared with third parties or used for AI training, fully adhering to the Google API Services User Data Policy.',
        },
      ],
      externalDocsUrl: 'https://developers.google.com/workspace/guides/mcp-server-tools',
      externalDocsLabel: 'Google Workspace Official MCP Documentation',
    },
  },
});

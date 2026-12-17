import { z } from 'zod';

export const COMPLIANCE_VERSION = '2026.12';

export const ComplianceSectionSchema = z.object({
  id: z.string().min(1),
  number: z.string().min(1),
  title: z.string().min(1),
  paragraphs: z.array(z.string().min(1)).min(1),
});
export type IComplianceSection = z.infer<typeof ComplianceSectionSchema>;

export const ComplianceDocumentSchema = z.object({
  title: z.string().min(1),
  version: z.string().min(1),
  lastUpdated: z.string().min(1),
  organization: z.string().min(1),
  canonicalUrl: z.url(),
  contactEmail: z.email(),
  sections: z.array(ComplianceSectionSchema).min(1),
});
export type IComplianceDocument = z.infer<typeof ComplianceDocumentSchema>;

export const PRIVACY_CONTENT: IComplianceDocument = ComplianceDocumentSchema.parse({
  title: 'Privacy Policy & Data Protection',
  version: COMPLIANCE_VERSION,
  lastUpdated: 'December 17, 2026',
  organization: 'tupynambalucas-dev',
  canonicalUrl: 'https://identity-portal.tupynambalucas.dev/privacy',
  contactEmail: 'privacy@tupynambalucas.dev',
  sections: [
    {
      id: 'commitment',
      number: '1',
      title: 'Commitment to Privacy and Security',
      paragraphs: [
        'The tupynambalucas-dev organization is committed to safeguarding the privacy, data integrity, and security of all users, customers, and systems interacting with our applications, CLI tools, and cloud integrations.',
        'This Privacy Policy establishes the data governance and processing standards observed across all organization applications — including the Google Cloud platform app tupynambalucas-org-workspace (Rclone Desktop Client and Workspace/AppSheet automation), the 4-Tier GitHub Apps, the Discord Bot applications (org-comms, org-community, org-ops), and the Meta Business application (tupynambalucas-org-meta) — in compliance with LGPD (Brazilian Law No. 13.709/2018), GDPR (EU Regulation 2016/679), and the Google API Services User Data Policy.',
      ],
    },
    {
      id: 'data-collection',
      number: '2',
      title: 'Data Collected and Processing Purpose',
      paragraphs: [
        'All organization applications operate strictly under the Principle of Least Privilege (PoLP) and Data Minimization:',
        'tupynambalucas-org-workspace (Rclone Desktop Client & CLI): OAuth 2.0 tokens are stored exclusively on the user workstation (encrypted rclone.conf or OS credential vault). Our remote servers never receive, intercept, or store your access tokens or synchronized files.',
        'tupynambalucas-org-workspace (Google Workspace / AppSheet Automation): Spreadsheets and documents flow strictly between authorized Google Drive, Sheets, and Docs endpoints via a dedicated Service Account with zero parallel business-data retention.',
        'Organizational GitHub Apps (org-manager, org-automation, org-guardian, developer-tools): Machine identities operate with ephemeral, repository-scoped Installation Access Tokens minted via GitHub Actions OIDC (actions/create-github-app-token) or Cloudflare Workers Web Crypto (identity-portal.tupynambalucas.dev).',
        'Discord Bot Applications (org-comms, org-community, org-ops) and Meta Business Application (tupynambalucas-org-meta): Process only operational events, webhook payloads verified via cryptographic signatures (Ed25519 / X-Hub-Signature-256), and editorial/messaging payloads explicitly authorized by organization administrators.',
      ],
    },
    {
      id: 'google-compliance',
      number: '3',
      title: 'Google API Services User Data Policy (Limited Use)',
      paragraphs: [
        'Our use and transfer of information received from Google APIs to any other application adheres strictly to the Google API Services User Data Policy, including the Limited Use requirements:',
        '1. We never use data obtained through Google APIs to develop, train, or improve generalized AI or machine learning models.',
        '2. No human reads user files or metadata except when explicitly authorized for support or required by applicable law.',
        '3. We never sell, rent, or transfer user data to advertising networks or data brokers.',
      ],
    },
    {
      id: 'security-retention',
      number: '4',
      title: 'Information Security and Retention',
      paragraphs: [
        'We enforce defense-in-depth technical and organizational controls across all edge and workstation surfaces:',
        'Mandatory TLS 1.3 transport encryption with HSTS preload across all *.tupynambalucas.dev domains and strict security headers (X-Content-Type-Options: nosniff, X-Frame-Options: DENY, Referrer-Policy).',
        'Zero-disk-secret governance using Infisical Cloud (Universal Auth) and Cloudflare Worker Secrets, with Cloudflare Access Zero Trust protecting all administrative endpoints.',
      ],
    },
    {
      id: 'user-rights',
      number: '5',
      title: 'Data Subject Rights, Revocation, and Deletion',
      paragraphs: [
        'You have the right to confirm data processing, access or export your data, revoke OAuth consent at any time via https://myaccount.google.com/permissions or your GitHub/Discord/Meta security settings, and request full data deletion.',
        'For privacy inquiries or deletion requests, review our User Data Deletion procedure at https://identity-portal.tupynambalucas.dev/data-deletion or contact privacy@tupynambalucas.dev.',
      ],
    },
  ],
});

export const TERMS_CONTENT: IComplianceDocument = ComplianceDocumentSchema.parse({
  title: 'Terms of Service for Applications and APIs',
  version: COMPLIANCE_VERSION,
  lastUpdated: 'December 17, 2026',
  organization: 'tupynambalucas-dev',
  canonicalUrl: 'https://identity-portal.tupynambalucas.dev/terms',
  contactEmail: 'legal@tupynambalucas.dev',
  sections: [
    {
      id: 'acceptance',
      number: '1',
      title: 'Acceptance of Terms',
      paragraphs: [
        'By using any application, CLI tool, software library, or cloud integration maintained by tupynambalucas-dev (including tupynambalucas-org-workspace, organizational GitHub Apps, Discord Bot applications, and tupynambalucas-org-meta), you agree to be bound by these Terms of Service.',
        'If you do not agree with any provision herein, discontinue use immediately and revoke any permissions granted on third-party identity providers (Google, GitHub, Discord, or Meta).',
      ],
    },
    {
      id: 'authorized-use',
      number: '2',
      title: 'Authorized Use and Responsibilities',
      paragraphs: [
        'Our software tools and machine identities are provided for lawful software engineering, DevOps automation, cloud backup, and organizational communications.',
        'You may not use our applications to: (a) violate applicable laws or provider terms; (b) circumvent rate limits or access controls of third-party APIs; or (c) distribute malware or disrupt network infrastructure.',
      ],
    },
    {
      id: 'intellectual-property',
      number: '3',
      title: 'Intellectual Property and Licensing',
      paragraphs: [
        'Source code for open-source tupynambalucas-dev repositories is distributed under standard open-source licenses (predominantly Apache License 2.0) as declared in each repository LICENSE file.',
        'Trademarks, domain names (*.tupynambalucas.dev), and visual brand assets remain the exclusive property of tupynambalucas-dev.',
      ],
    },
    {
      id: 'warranties-liability',
      number: '4',
      title: 'Disclaimer of Warranties and Limitation of Liability',
      paragraphs: [
        'All software and integrations are provided "as is", without express or implied warranties of merchantability or fitness for a particular purpose.',
        'In no event shall tupynambalucas-dev be liable for indirect damages, data loss, or service interruptions caused by misuse or upstream third-party cloud outages (Google, GitHub, Discord, Meta, or Cloudflare).',
      ],
    },
    {
      id: 'updates-contact',
      number: '5',
      title: 'Changes and Legal Contact',
      paragraphs: [
        'We may update these Terms periodically to reflect regulatory updates or newly provisioned organizational applications. The authoritative version is always published at https://identity-portal.tupynambalucas.dev/terms.',
        'Legal and compliance contact: legal@tupynambalucas.dev.',
      ],
    },
  ],
});

export const DATA_DELETION_CONTENT: IComplianceDocument = ComplianceDocumentSchema.parse({
  title: 'User Data Deletion Instructions',
  version: COMPLIANCE_VERSION,
  lastUpdated: 'December 17, 2026',
  organization: 'tupynambalucas-dev',
  canonicalUrl: 'https://identity-portal.tupynambalucas.dev/data-deletion',
  contactEmail: 'privacy@tupynambalucas.dev',
  sections: [
    {
      id: 'overview',
      number: '1',
      title: 'Scope and Zero-Retention Architecture',
      paragraphs: [
        'tupynambalucas-dev applications across Meta (WhatsApp Business Cloud API and Instagram Graph API via tupynambalucas-org-meta), Google Workspace (tupynambalucas-org-workspace), Discord, and GitHub follow a strict data-minimization architecture and do not maintain third-party consumer profiling databases.',
        'If you have interacted with any tupynambalucas-dev messaging channel, webhook, or OAuth application, you may request complete deletion of any associated operational records at any time.',
      ],
    },
    {
      id: 'self-service-revocation',
      number: '2',
      title: 'Immediate Self-Service Access Revocation',
      paragraphs: [
        'Meta (Facebook / Instagram / WhatsApp): Open your Facebook or Instagram account Settings -> Security and Login -> Apps and Websites (or Business Integrations), locate tupynambalucas-org-meta, and click Remove.',
        'Google Account: Visit https://myaccount.google.com/permissions, select tupynambalucas-org-workspace, and revoke access. Locally stored Rclone tokens can be removed directly from your rclone.conf file.',
        'GitHub & Discord: Revoke application authorization in GitHub Settings -> Applications or Discord User Settings -> Authorized Apps.',
      ],
    },
    {
      id: 'deletion-request',
      number: '3',
      title: 'Formal Data Deletion Request & SLA',
      paragraphs: [
        'To request permanent erasure of any operational logs, messaging metadata, or audit records associated with your identifier (phone number, Instagram/Facebook ID, Discord User ID, or email address), send an email to privacy@tupynambalucas.dev with the subject line "Data Deletion Request" and the relevant platform identifier.',
        'All verified deletion requests are acknowledged within 48 hours and completed permanently within 15 calendar days (in compliance with LGPD Art. 18, GDPR Art. 17, and Meta Platform Terms), with written confirmation sent upon completion.',
      ],
    },
  ],
});

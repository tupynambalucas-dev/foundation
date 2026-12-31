import assert from 'node:assert/strict';
import {
  AUTHORIZED_BOT_LOGINS,
  AUTHORIZED_BOT_USER_IDS,
  GITHUB_APP_TIERS,
  GITHUB_MANIFESTS_BY_SLUG,
  GUARDIAN_BOT_USER_IDS,
  PORTAL_APPS_CATALOG,
} from '@tupynambalucas-dev/identity-apps';
import { describe, it } from 'node:test';
import {
  AllAppsDriftResponseSchema,
  AppDriftReportSchema,
  AppsStatusResponseSchema,
} from '@tupynambalucas-dev/identity-core';
import type { PortalEnv, PrGateParams } from '../types';
import { handleTurnstileVerify } from '../security/turnstile';
import { handleAppsStatus } from './apps-status';
import { handleGitHubManifestCallback } from './callback';
import { computeAppDriftDiffs, handleAdminAppDrift, handleAdminDrift } from './drift';
import { handleGitHubManifestProvision } from './provision';
import {
  evaluateBotFileConfinement,
  evaluateRbacGate,
  evaluateSemanticGate,
  isBotAuthor,
} from './gates';
import {
  buildWorkflowInstanceId,
  signPortalState,
  verifyGitHubWebhookSignature,
  verifyPortalState,
} from './signature';
import { handleGitHubWebhook } from './webhooks';

async function computeHmacHeader(body: string, secret: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(body));
  const hex = Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  return `sha256=${hex}`;
}

function createMockEnv(overrides: Partial<PortalEnv> = {}): PortalEnv {
  return {
    ASSETS: {
      fetch: async () => new Response('ok'),
    } as unknown as Fetcher,
    PR_GATE_WORKFLOW: {
      create: async (opts?: { id?: string; params?: PrGateParams }) => ({
        id: opts?.id || 'mock-id',
      }),
    } as unknown as Workflow<PrGateParams>,
    GITHUB_WEBHOOK_SECRET: 'test-webhook-secret-32-bytes-minimum',
    PORTAL_STATE_SECRET: 'test-portal-state-secret-32-bytes',
    ...overrides,
  };
}

describe('Cloudflare Portal Signature & Workflow Instance ID', () => {
  it('accepts valid HMAC-SHA256 webhook signature and rejects tampered/missing signatures', async () => {
    const secret = 'super-secret-hmac-key';
    const body = JSON.stringify({ zen: 'enterprise-determinism' });
    const raw = new TextEncoder().encode(body).buffer;
    const validSig = await computeHmacHeader(body, secret);

    assert.equal(await verifyGitHubWebhookSignature(raw, validSig, secret), true);
    assert.equal(await verifyGitHubWebhookSignature(raw, 'sha256=deadbeef', secret), false);
    assert.equal(await verifyGitHubWebhookSignature(raw, null, secret), false);
    assert.equal(
      await verifyGitHubWebhookSignature(
        new TextEncoder().encode('tampered').buffer,
        validSig,
        secret
      ),
      false
    );
  });

  it('sanitizes dotfiles (.github, .github-private) to comply with Cloudflare Workflows ID regex', () => {
    const regex = /^[a-zA-Z0-9_][a-zA-Z0-9-_]*$/;
    const id1 = buildWorkflowInstanceId('.github', 42, 'abcdef1234567890', 'deliv-123456789');
    const id2 = buildWorkflowInstanceId(
      '.github-private',
      7,
      '1234567890abcdef',
      'deliv-987654321'
    );
    const longId = buildWorkflowInstanceId('a'.repeat(120), 999, 'abcdef123456', 'deliv-123456');

    assert.match(id1, regex);
    assert.match(id2, regex);
    assert.match(longId, regex);
    assert.ok(id1.length <= 100);
    assert.ok(id2.length <= 100);
    assert.ok(longId.length <= 100);
    assert.ok(!id1.includes('.'));
    assert.ok(!id2.includes('.'));
  });

  it('signs, verifies, and expires stateless CSRF portal state tokens', async () => {
    const secret = 'csrf-state-secret';
    const now = 1_800_000_000_000;
    const token = await signPortalState('guardian', secret, 600, now);

    const ok = await verifyPortalState(token, secret, now + 30_000);
    assert.equal(ok?.tier, 'guardian');

    const expired = await verifyPortalState(token, secret, now + 700_000);
    assert.equal(expired, null);

    const tampered = await verifyPortalState(`${token}x`, secret, now + 30_000);
    assert.equal(tampered, null);
  });
});

describe('7-Gate Pure Quality Evaluators', () => {
  it('enforces Gate 3 RBAC allowlist by immutable ID and SSOT login, blocking external contractors', () => {
    const automationBotLogin = AUTHORIZED_BOT_LOGINS.find((l) => l !== 'dependabot[bot]')!;
    assert.equal(evaluateRbacGate('tupynambalucas', 53620332).passed, true);
    assert.equal(evaluateRbacGate(automationBotLogin).passed, true);
    assert.equal(evaluateRbacGate('any-renamed-future-name[bot]', 353557933).passed, true);
    assert.equal(isBotAuthor('any-renamed-future-name', 'Bot', 353557933), true);
    assert.equal(evaluateRbacGate('external-contractor', 99999999).passed, false);
  });

  it('enforces Gate 5 Conventional Commits and Zero-Emoji invariant', () => {
    assert.equal(
      evaluateSemanticGate('feat(portal): add workflows webhook', 'Clean description', [
        'feat(portal): init',
      ]).passed,
      true
    );
    assert.equal(
      evaluateSemanticGate('Update stuff without prefix', 'Clean description', []).passed,
      false
    );
    assert.equal(evaluateSemanticGate(`feat(portal): launch \u{1F680}`, 'Clean', []).passed, false);
    assert.equal(
      evaluateSemanticGate('feat(portal): clean title', 'Clean', [`fix: patch \u{1F41B}`]).passed,
      false
    );
  });

  it('enforces Gate 7 bot file confinement allowlist', () => {
    const automationBotLogin = AUTHORIZED_BOT_LOGINS.find((l) => l !== 'dependabot[bot]')!;
    assert.equal(
      evaluateBotFileConfinement(automationBotLogin, [
        'CHANGELOG.md',
        'package.json',
        '.release-please-manifest.json',
      ]).passed,
      true
    );
    assert.equal(
      evaluateBotFileConfinement(automationBotLogin, ['CHANGELOG.md', 'src/worker.ts']).passed,
      false
    );
    assert.equal(evaluateBotFileConfinement('tupynambalucas', ['src/worker.ts']).passed, true);
  });
});

describe('HTTP Handlers (Webhooks & Manifest Callback)', () => {
  it('rejects unsigned POST /webhooks/github with HTTP 401 and accepts signed pull_request with HTTP 202', async () => {
    const env = createMockEnv();
    const unsignedReq = new Request('https://identity-portal.tupynambalucas.dev/webhooks/github', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ zen: 'probe' }),
    });
    const unsignedRes = await handleGitHubWebhook(unsignedReq, env);
    assert.equal(unsignedRes.status, 401);

    const prBody = JSON.stringify({
      action: 'opened',
      repository: { name: '.github', owner: { login: 'tupynambalucas-dev' } },
      pull_request: {
        number: 15,
        draft: false,
        title: 'chore(governance): update ruleset docs',
        body: 'Clean PR body',
        head: { sha: 'abcdef1234567890abcdef1234567890abcdef12' },
        user: { login: 'tupynambalucas' },
      },
    });
    const sig = await computeHmacHeader(prBody, env.GITHUB_WEBHOOK_SECRET!);
    const signedReq = new Request('https://identity-portal.tupynambalucas.dev/webhooks/github', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Hub-Signature-256': sig,
        'X-GitHub-Event': 'pull_request',
        'X-GitHub-Delivery': '11111111-2222-3333-4444-555555555555',
      },
      body: prBody,
    });
    const signedRes = await handleGitHubWebhook(signedReq, env);
    assert.equal(signedRes.status, 202);
    const json = (await signedRes.json()) as {
      accepted: boolean;
      instanceId: string;
    };
    assert.equal(json.accepted, true);
    assert.match(json.instanceId, /^pr__github_15_/);
  });

  it('handles duplicate Workflow instance IDs idempotently with HTTP 200', async () => {
    const env = createMockEnv({
      PR_GATE_WORKFLOW: {
        create: async () => {
          throw new Error('Workflow creation failed (instance.already_exists)');
        },
      } as unknown as Workflow<PrGateParams>,
    });

    const prBody = JSON.stringify({
      action: 'synchronize',
      repository: {
        name: 'foundation',
        owner: { login: 'tupynambalucas-dev' },
      },
      pull_request: {
        number: 30,
        draft: false,
        title: 'feat(portal): add workflows',
        body: '',
        head: { sha: '1234567890abcdef1234567890abcdef12345678' },
        user: { login: 'tupynambalucas' },
      },
    });
    const sig = await computeHmacHeader(prBody, env.GITHUB_WEBHOOK_SECRET!);
    const req = new Request('https://identity-portal.tupynambalucas.dev/webhooks/github', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Hub-Signature-256': sig,
        'X-GitHub-Event': 'pull_request',
        'X-GitHub-Delivery': 'dup-delivery-1',
      },
      body: prBody,
    });
    const res = await handleGitHubWebhook(req, env);
    assert.equal(res.status, 200);
    const json = (await res.json()) as { duplicate: boolean };
    assert.equal(json.duplicate, true);
  });

  it('enforces fail-closed Cloudflare Access and CSRF state in GET /api/github/callback', async () => {
    const unconfiguredEnv = createMockEnv();
    const failClosedRes = await handleGitHubManifestCallback(
      new Request(
        'https://identity-portal.tupynambalucas.dev/api/github/callback?code=abc&state=xyz'
      ),
      unconfiguredEnv
    );
    assert.equal(failClosedRes.status, 403);

    const aud = 'test-aud-callback';
    const { jwt, jwks } = await createTestAccessJwtAndJwks(aud);
    const envWithAccess = createMockEnv({
      CF_ACCESS_TEAM_DOMAIN: 'tupynambalucas.cloudflareaccess.com',
      CF_ACCESS_AUD: aud,
    });
    const noHeaderRes = await handleGitHubManifestCallback(
      new Request(
        'https://identity-portal.tupynambalucas.dev/api/github/callback?code=abc&state=xyz'
      ),
      envWithAccess
    );
    assert.equal(noHeaderRes.status, 401);

    const mockJwksFetch: typeof fetch = async () => Response.json(jwks);
    const badStateRes = await handleGitHubManifestCallback(
      new Request(
        'https://identity-portal.tupynambalucas.dev/api/github/callback?code=abc&state=invalid',
        { headers: { 'Cf-Access-Jwt-Assertion': jwt } }
      ),
      envWithAccess,
      { fetcher: mockJwksFetch }
    );
    assert.equal(badStateRes.status, 401);
  });

  it('enforces fail-closed Cloudflare Access and renders auto-submit manifest form in GET /api/github/provision', async () => {
    const unconfiguredEnv = createMockEnv();
    const failClosedRes = await handleGitHubManifestProvision(
      new Request(
        'https://identity-portal.tupynambalucas.dev/api/github/provision?tier=org-guardian'
      ),
      unconfiguredEnv
    );
    assert.equal(failClosedRes.status, 403);

    const aud = 'test-aud-provision';
    const { jwt, jwks } = await createTestAccessJwtAndJwks(aud);
    const envWithAccess = createMockEnv({
      CF_ACCESS_TEAM_DOMAIN: 'tupynambalucas.cloudflareaccess.com',
      CF_ACCESS_AUD: aud,
    });
    const noHeaderRes = await handleGitHubManifestProvision(
      new Request(
        'https://identity-portal.tupynambalucas.dev/api/github/provision?tier=org-guardian'
      ),
      envWithAccess
    );
    assert.equal(noHeaderRes.status, 401);

    const mockJwksFetch: typeof fetch = async () => Response.json(jwks);
    const invalidTierRes = await handleGitHubManifestProvision(
      new Request('https://identity-portal.tupynambalucas.dev/api/github/provision?tier=unknown', {
        headers: { 'Cf-Access-Jwt-Assertion': jwt },
      }),
      envWithAccess,
      { fetcher: mockJwksFetch }
    );
    assert.equal(invalidTierRes.status, 400);

    const okRes = await handleGitHubManifestProvision(
      new Request(
        'https://identity-portal.tupynambalucas.dev/api/github/provision?tier=org-guardian',
        { headers: { 'Cf-Access-Jwt-Assertion': jwt } }
      ),
      envWithAccess,
      { fetcher: mockJwksFetch }
    );
    assert.equal(okRes.status, 200);
    assert.match(okRes.headers.get('Content-Type') || '', /text\/html/);
    const html = await okRes.text();
    assert.match(
      html,
      /https:\/\/github\.com\/organizations\/tupynambalucas-dev\/settings\/apps\/new\?state=/
    );
    assert.match(html, /tupynambalucas-org-guardian/);
    assert.match(html, /https:\/\/identity-portal\.tupynambalucas\.dev\/api\/github\/callback/);
  });

  it('re-triggers PR_GATE_WORKFLOW when check_suite completes with passing conclusion', async () => {
    const created: Array<{ id: string; params: PrGateParams }> = [];
    const env = createMockEnv({
      PR_GATE_WORKFLOW: {
        create: async (opts: { id: string; params: PrGateParams }) => {
          created.push(opts);
          return { id: opts.id };
        },
      } as unknown as Workflow<PrGateParams>,
    });

    const checkBody = JSON.stringify({
      action: 'completed',
      repository: { name: 'foundation', owner: { login: 'tupynambalucas-dev' } },
      check_suite: {
        head_sha: 'abcdef1234567890abcdef1234567890abcdef12',
        conclusion: 'success',
        pull_requests: [{ number: 42 }],
      },
    });
    const sig = await computeHmacHeader(checkBody, env.GITHUB_WEBHOOK_SECRET!);
    const req = new Request('https://identity-portal.tupynambalucas.dev/webhooks/github', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Hub-Signature-256': sig,
        'X-GitHub-Event': 'check_suite',
        'X-GitHub-Delivery': 'check-delivery-42',
      },
      body: checkBody,
    });
    const res = await handleGitHubWebhook(req, env);
    assert.equal(res.status, 202);
    assert.equal(created.length, 1);
    assert.equal(created[0].params.pullNumber, 42);
    assert.equal(created[0].params.repo, 'foundation');
  });

  it('returns live provisioned and pending states from GET /api/apps/status', async () => {
    const mockFetch: typeof fetch = async (input) => {
      const url = String(input);
      if (url.endsWith('/tupynambalucas-org-guardian')) {
        return new Response(
          JSON.stringify({
            id: 5959745,
            html_url: 'https://github.com/apps/tupynambalucas-org-guardian',
          }),
          {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
          }
        );
      }
      if (url.endsWith('/tupynambalucas-org-automation')) {
        return new Response(JSON.stringify({ message: 'Not Found' }), {
          status: 404,
        });
      }
      return new Response(
        JSON.stringify({
          id: 5648756,
          html_url: 'https://github.com/apps/tupynambalucas-org-manager',
        }),
        {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }
      );
    };

    const res = await handleAppsStatus(
      new Request('https://identity-portal.tupynambalucas.dev/api/apps/status'),
      undefined,
      mockFetch
    );
    assert.equal(res.status, 200);
    assert.match(res.headers.get('Cache-Control') || '', /max-age=60/);
    const data = (await res.json()) as {
      apps: Array<{ slug: string; provisioned: boolean; appId: string | null }>;
    };
    const guardian = data.apps.find((a) => a.slug === 'org-guardian');
    const automation = data.apps.find((a) => a.slug === 'org-automation');
    assert.equal(guardian?.provisioned, true);
    assert.equal(guardian?.appId, '5959745');
    assert.equal(automation?.provisioned, false);
    assert.equal(automation?.appId, null);
  });

  it('auto-discovers all GitHub and Google apps with accurate manifest scopes, immutable IDs, and pure GitHub projection', () => {
    assert.equal(GITHUB_APP_TIERS.length, 6);
    assert.equal(Object.keys(GITHUB_MANIFESTS_BY_SLUG).length, GITHUB_APP_TIERS.length);
    assert.ok(AUTHORIZED_BOT_USER_IDS.includes(353557933));
    assert.ok(GUARDIAN_BOT_USER_IDS.includes(362146655));

    const directoryTier = GITHUB_APP_TIERS.find((t) => t.slug === 'org-directory');
    assert.equal(directoryTier?.name, 'tupynambalucas-org-directory');
    assert.equal(directoryTier?.secretPrefix, 'DIRECTORY');
    assert.equal(directoryTier?.infisicalPath, '/directory');

    const directoryCatalog = PORTAL_APPS_CATALOG.find((a) => a.slug === 'org-directory');
    assert.equal(directoryCatalog?.landingUrl, '/apps/org-directory');
    assert.deepEqual(directoryCatalog?.scopes, ['members:read', 'metadata:read']);

    const provisionerTier = GITHUB_APP_TIERS.find((t) => t.slug === 'org-provisioner');
    assert.equal(provisionerTier?.name, 'tupynambalucas-org-provisioner');
    assert.equal(provisionerTier?.secretPrefix, 'PROVISIONER');
    assert.equal(provisionerTier?.infisicalPath, '/provisioning');

    const provisionerCatalog = PORTAL_APPS_CATALOG.find((a) => a.slug === 'org-provisioner');
    assert.equal(provisionerCatalog?.landingUrl, '/apps/org-provisioner');
    assert.deepEqual(provisionerCatalog?.scopes, [
      'administration:write',
      'contents:write',
      'metadata:read',
      'organization_custom_properties:write',
      'repository_creation:write',
      'repository_custom_properties:write',
    ]);

    const guardianTier = GITHUB_APP_TIERS.find((t) => t.slug === 'org-guardian');
    assert.equal(guardianTier?.name, 'tupynambalucas-org-guardian');
    assert.equal(guardianTier?.secretPrefix, 'GUARDIAN');
    assert.equal(guardianTier?.infisicalPath, '/protection');
    assert.equal(guardianTier?.botUserId, 362146655);

    const guardianCatalog = PORTAL_APPS_CATALOG.find((a) => a.slug === 'org-guardian');
    assert.equal(guardianCatalog?.landingUrl, '/apps/org-guardian');
    assert.ok(guardianCatalog?.scopes.includes('contents:write'));
    assert.ok(!guardianCatalog?.scopes.includes('contents:read'));

    const gcloudApps = PORTAL_APPS_CATALOG.filter(
      (a) => a.provider === 'gcloud' || a.provider === 'workspace'
    );
    assert.equal(gcloudApps.length, 2);
    assert.deepEqual(
      gcloudApps.map((a) => a.slug),
      ['org-sso', 'org-workspace']
    );
    const orgSso = gcloudApps.find((a) => a.slug === 'org-sso');
    assert.equal(orgSso?.landingUrl, '/apps/org-sso');
    assert.ok(orgSso?.scopes.includes('openid'));
    const orgWorkspace = gcloudApps.find((a) => a.slug === 'org-workspace');
    assert.equal(orgWorkspace?.landingUrl, '/apps/org-workspace');
    const gcloudScopes = new Set(orgWorkspace?.scopes || []);
    assert.ok(gcloudScopes.has('https://www.googleapis.com/auth/drive.file'));
    assert.ok(gcloudScopes.has('https://www.googleapis.com/auth/spreadsheets'));

    const discordApps = PORTAL_APPS_CATALOG.filter((a) => a.provider === 'discord');
    assert.equal(discordApps.length, 3);
    assert.deepEqual(
      discordApps.map((a) => a.slug),
      ['org-comms', 'org-community', 'org-ops']
    );
    assert.equal(discordApps[0]?.landingUrl, '/apps/org-comms');
    const discordScopes = new Set(discordApps[0]?.scopes || []);
    assert.ok(discordScopes.has('ADMINISTRATOR'));
    assert.ok(discordScopes.has('MANAGE_CHANNELS'));
    assert.ok(discordScopes.has('MANAGE_WEBHOOKS'));

    for (const manifest of Object.values(GITHUB_MANIFESTS_BY_SLUG)) {
      assert.equal('portal' in manifest, false);
      assert.equal('provider' in manifest, false);
      assert.equal(typeof manifest.description, 'string');
      assert.ok(String(manifest.description).includes('###'));
      const perms = (manifest.default_permissions || {}) as Record<string, string>;
      const events = (manifest.default_events || []) as string[];
      assert.equal('team_discussions' in perms, false);
      assert.equal(events.includes('installation'), false);
      assert.equal(events.includes('installation_repositories'), false);
    }
  });
});

function toBase64Url(input: Uint8Array | string): string {
  const bytes = typeof input === 'string' ? new TextEncoder().encode(input) : input;
  let binary = '';
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

async function createTestAccessJwtAndJwks(aud: string, kid = 'test-kid-1') {
  const keyPair = await crypto.subtle.generateKey(
    {
      name: 'RSASSA-PKCS1-v1_5',
      modulusLength: 2048,
      publicExponent: new Uint8Array([1, 0, 1]),
      hash: 'SHA-256',
    },
    true,
    ['sign', 'verify']
  );
  const publicJwk = (await crypto.subtle.exportKey('jwk', keyPair.publicKey)) as Record<
    string,
    unknown
  >;
  const now = Math.floor(Date.now() / 1000);
  const header = toBase64Url(JSON.stringify({ alg: 'RS256', kid, typ: 'JWT' }));
  const payload = toBase64Url(
    JSON.stringify({
      aud: [aud],
      email: 'maintainer@tupynambalucas.dev',
      iat: now - 30,
      nbf: now - 30,
      exp: now + 300,
    })
  );
  const signingInput = `${header}.${payload}`;
  const sig = await crypto.subtle.sign(
    'RSASSA-PKCS1-v1_5',
    keyPair.privateKey,
    new TextEncoder().encode(signingInput)
  );
  return {
    jwt: `${signingInput}.${toBase64Url(new Uint8Array(sig))}`,
    jwks: { keys: [{ ...publicJwk, kid, alg: 'RS256' }] },
  };
}

describe('Immutable App-ID Drift Detection & Zero Trust Admin Endpoints', () => {
  it('computes exact diffs for name, description, homepage_url, webhook_url, permissions, and events', () => {
    const guardianManifest = GITHUB_MANIFESTS_BY_SLUG['org-guardian']!;
    const syncedDiffs = computeAppDriftDiffs(
      guardianManifest,
      {
        id: 5959745,
        slug: 'tupynambalucas-org-guardian',
        name: String(guardianManifest.name),
        description: String(guardianManifest.description),
        external_url: String(guardianManifest.url),
        permissions: guardianManifest.default_permissions as Record<string, string>,
        events: guardianManifest.default_events as string[],
      },
      { url: 'https://identity-portal.tupynambalucas.dev/webhooks/github' },
      { includePrivateFields: true }
    );
    assert.equal(syncedDiffs.length, 0);

    const driftedDiffs = computeAppDriftDiffs(
      guardianManifest,
      {
        id: 5959745,
        slug: 'tupynambalucas-dev-pr-guardian',
        name: 'tupynambalucas-dev-pr-guardian',
        description: 'Legacy description',
        external_url: 'https://identity-portal.tupynambalucas.dev',
        permissions: { checks: 'read', contents: 'read' },
        events: ['pull_request'],
      },
      { url: 'https://legacy.example.com/hook' },
      { includePrivateFields: true }
    );
    const fields = new Set(driftedDiffs.map((d) => d.field));
    assert.equal(driftedDiffs.length, 6);
    assert.ok(fields.has('name'));
    assert.ok(fields.has('description'));
    assert.ok(fields.has('homepage_url'));
    assert.ok(fields.has('webhook_url'));
    assert.ok(fields.has('permissions'));
    assert.ok(fields.has('events'));
  });

  it('detects synced, drifted (by immutable App ID despite legacy slug), and unprovisioned states via Infisical + GET /app', async () => {
    const guardianManifest = GITHUB_MANIFESTS_BY_SLUG['org-guardian']!;
    const mockFetch: typeof fetch = async (input, init) => {
      const url = String(input);
      if (url.endsWith('/api/v1/auth/universal-auth/login')) {
        return Response.json({ accessToken: 'ephemeral-infisical-token' });
      }
      if (url.includes('/api/v3/secrets/raw?')) {
        const parsed = new URL(url);
        const secretPath = parsed.searchParams.get('secretPath');
        if (secretPath === '/protection') {
          return Response.json({
            secrets: [
              { secretKey: 'GUARDIAN_APP_ID', secretValue: '5959745' },
              {
                secretKey: 'GUARDIAN_APP_PRIVATE_KEY_BASE64',
                secretValue: 'fake-pem-b64',
              },
            ],
          });
        }
        if (secretPath === '/delivery') {
          return Response.json({
            secrets: [
              { secretKey: 'AUTOMATION_APP_ID', secretValue: '5700001' },
              {
                secretKey: 'AUTOMATION_APP_PRIVATE_KEY_BASE64',
                secretValue: 'fake-pem-b64',
              },
            ],
          });
        }
        return new Response(JSON.stringify({ message: 'Not Found' }), {
          status: 404,
        });
      }
      if (url === 'https://api.github.com/app') {
        const auth = new Headers(init?.headers).get('Authorization') || '';
        if (auth === 'Bearer jwt-5959745') {
          return Response.json({
            id: 5959745,
            slug: 'tupynambalucas-org-guardian',
            name: String(guardianManifest.name),
            description: String(guardianManifest.description),
            external_url: String(guardianManifest.url),
            html_url: 'https://github.com/apps/tupynambalucas-org-guardian',
            permissions: guardianManifest.default_permissions,
            events: guardianManifest.default_events,
          });
        }
        if (auth === 'Bearer jwt-5700001') {
          return Response.json({
            id: 5700001,
            slug: 'tupynambalucas-dev-ci',
            name: 'tupynambalucas-dev-ci',
            description: 'Old CI description',
            external_url: 'https://identity-portal.tupynambalucas.dev',
            html_url: 'https://github.com/apps/tupynambalucas-dev-ci',
            permissions: { contents: 'write' },
            events: [],
          });
        }
      }
      if (url === 'https://api.github.com/app/hook/config') {
        return Response.json({
          url: 'https://identity-portal.tupynambalucas.dev/webhooks/github',
        });
      }
      return new Response(JSON.stringify({ message: 'Not Found' }), {
        status: 404,
      });
    };

    const env = createMockEnv({
      INFISICAL_CLIENT_ID: 'test-org-operator-id',
      INFISICAL_CLIENT_SECRET: 'test-org-operator-secret',
      INFISICAL_PROJECT_ID: 'f61e132a-5c83-4ef1-92af-52c469acecf5',
    });

    const res = await handleAppsStatus(
      new Request('https://identity-portal.tupynambalucas.dev/api/apps/status'),
      env,
      {
        fetcher: mockFetch,
        jwtSigner: async (appId) => `jwt-${appId}`,
      }
    );
    assert.equal(res.status, 200);
    const parsed = AppsStatusResponseSchema.parse(await res.json());
    const guardian = parsed.apps.find((a) => a.slug === 'org-guardian');
    const automation = parsed.apps.find((a) => a.slug === 'org-automation');
    const orgManager = parsed.apps.find((a) => a.slug === 'org-manager');

    assert.equal(guardian?.state, 'synced');
    assert.equal(guardian?.provisioned, true);
    assert.equal(guardian?.driftCount, 0);
    assert.equal(guardian?.appId, '5959745');

    assert.equal(automation?.state, 'drifted');
    assert.equal(automation?.provisioned, true);
    assert.equal(automation?.appId, '5700001');
    assert.equal(automation?.liveSlug, 'tupynambalucas-dev-ci');
    assert.ok((automation?.driftCount || 0) > 0);

    assert.equal(orgManager?.state, 'unprovisioned');
    assert.equal(orgManager?.provisioned, false);
    assert.equal(orgManager?.appId, null);
  });

  it('enforces fail-closed Cloudflare Access on /api/admin/drift and /api/admin/apps/:slug/drift', async () => {
    const unconfiguredEnv = createMockEnv();
    const blockedUnconfigured = await handleAdminDrift(
      new Request('https://identity-portal.tupynambalucas.dev/api/admin/drift'),
      unconfiguredEnv
    );
    assert.equal(blockedUnconfigured.status, 403);

    const aud = 'test-access-aud-drift';
    const { jwt, jwks } = await createTestAccessJwtAndJwks(aud);
    const accessEnv = createMockEnv({
      CF_ACCESS_TEAM_DOMAIN: 'tupynambalucas.cloudflareaccess.com',
      CF_ACCESS_AUD: aud,
      INFISICAL_CLIENT_ID: 'test-org-operator-admin-id',
      INFISICAL_CLIENT_SECRET: 'test-org-operator-secret',
      INFISICAL_PROJECT_ID: 'f61e132a-5c83-4ef1-92af-52c469acecf5',
    });

    const missingHeader = await handleAdminAppDrift(
      new Request('https://identity-portal.tupynambalucas.dev/api/admin/apps/org-automation/drift'),
      'org-automation',
      accessEnv
    );
    assert.equal(missingHeader.status, 401);

    const mockFetch: typeof fetch = async (input) => {
      const url = String(input);
      if (url.endsWith('/cdn-cgi/access/certs')) {
        return Response.json(jwks);
      }
      if (url.endsWith('/api/v1/auth/universal-auth/login')) {
        return Response.json({ accessToken: 'ephemeral-token-2' });
      }
      if (url.includes('/api/v3/secrets/raw?')) {
        const parsed = new URL(url);
        if (parsed.searchParams.get('secretPath') === '/delivery') {
          return Response.json({
            secrets: [
              { secretKey: 'AUTOMATION_APP_ID', secretValue: '5700001' },
              {
                secretKey: 'AUTOMATION_APP_PRIVATE_KEY_BASE64',
                secretValue: 'fake-pem',
              },
            ],
          });
        }
        return new Response(JSON.stringify({ message: 'Not Found' }), {
          status: 404,
        });
      }
      if (url === 'https://api.github.com/app') {
        return Response.json({
          id: 5700001,
          slug: 'tupynambalucas-dev-ci',
          name: 'tupynambalucas-dev-ci',
          description: 'Old CI description',
          external_url: 'https://identity-portal.tupynambalucas.dev',
          permissions: { contents: 'write' },
          events: [],
        });
      }
      return new Response(JSON.stringify({ message: 'Not Found' }), {
        status: 404,
      });
    };

    const invalidToken = await handleAdminAppDrift(
      new Request(
        'https://identity-portal.tupynambalucas.dev/api/admin/apps/org-automation/drift',
        {
          headers: { 'Cf-Access-Jwt-Assertion': 'not.a.valid.jwt' },
        }
      ),
      'org-automation',
      accessEnv,
      { fetcher: mockFetch }
    );
    assert.equal(invalidToken.status, 403);

    const okSingle = await handleAdminAppDrift(
      new Request(
        'https://identity-portal.tupynambalucas.dev/api/admin/apps/org-automation/drift',
        {
          headers: { 'Cf-Access-Jwt-Assertion': jwt },
        }
      ),
      'org-automation',
      accessEnv,
      { fetcher: mockFetch, jwtSigner: async () => 'signed-jwt' }
    );
    assert.equal(okSingle.status, 200);
    const singleReport = AppDriftReportSchema.parse(await okSingle.json());
    assert.equal(singleReport.slug, 'org-automation');
    assert.equal(singleReport.state, 'drifted');
    assert.equal(
      singleReport.settingsUrl,
      'https://github.com/organizations/tupynambalucas-dev/settings/apps/tupynambalucas-dev-ci'
    );
    assert.ok(singleReport.diffs.some((d) => d.field === 'name'));

    const okAll = await handleAdminDrift(
      new Request('https://identity-portal.tupynambalucas.dev/api/admin/drift', {
        headers: { 'Cf-Access-Jwt-Assertion': jwt },
      }),
      accessEnv,
      { fetcher: mockFetch, jwtSigner: async () => 'signed-jwt' }
    );
    assert.equal(okAll.status, 200);
    const allReport = AllAppsDriftResponseSchema.parse(await okAll.json());
    assert.equal(allReport.apps.length, 10);
    assert.ok(allReport.apps.some((a) => a.slug === 'org-directory'));
    assert.ok(allReport.apps.some((a) => a.slug === 'org-provisioner'));
    assert.ok(allReport.apps.some((a) => a.slug === 'org-comms'));
    assert.ok(allReport.apps.some((a) => a.slug === 'org-community'));
    assert.ok(allReport.apps.some((a) => a.slug === 'org-ops'));
    assert.ok(allReport.apps.some((a) => a.slug === 'cloudflare-access'));
  });
});

describe('Cloudflare Turnstile Server-Side Siteverify', () => {
  const turnstileEnv = {
    TURNSTILE_SECRET: '1x0000000000000000000000000000000AA',
    TURNSTILE_HOSTNAMES: 'identity-portal.tupynambalucas.dev',
  } as unknown as PortalEnv;

  it('rejects missing secret/config, invalid tokens, wrong hostname, or mismatched action with HTTP 403', async () => {
    const noConfig = await handleTurnstileVerify(
      new Request('https://identity-portal.tupynambalucas.dev/api/turnstile/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: 'tok-123' }),
      }),
      {} as PortalEnv
    );
    assert.equal(noConfig.status, 403);

    const missingToken = await handleTurnstileVerify(
      new Request('https://identity-portal.tupynambalucas.dev/api/turnstile/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: '' }),
      }),
      turnstileEnv
    );
    assert.equal(missingToken.status, 403);

    const wrongHost = await handleTurnstileVerify(
      new Request('https://identity-portal.tupynambalucas.dev/api/turnstile/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token: 'tok-123',
          action: 'portal-preclearance',
        }),
      }),
      turnstileEnv,
      async () =>
        Response.json({
          success: true,
          hostname: 'evil.example.com',
          action: 'portal-preclearance',
        })
    );
    assert.equal(wrongHost.status, 403);

    const wrongAction = await handleTurnstileVerify(
      new Request('https://identity-portal.tupynambalucas.dev/api/turnstile/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token: 'tok-123',
          action: 'portal-preclearance',
        }),
      }),
      turnstileEnv,
      async () =>
        Response.json({
          success: true,
          hostname: 'identity-portal.tupynambalucas.dev',
          action: 'other-action',
        })
    );
    assert.equal(wrongAction.status, 403);
  });

  it('approves valid Turnstile token matching allowed hostname and action with HTTP 200', async () => {
    let capturedRemoteIp = '';
    const okRes = await handleTurnstileVerify(
      new Request('https://identity-portal.tupynambalucas.dev/api/turnstile/verify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'CF-Connecting-IP': '203.0.113.42',
        },
        body: JSON.stringify({
          token: 'valid-turnstile-token',
          action: 'portal-preclearance',
        }),
      }),
      turnstileEnv,
      async (_input, init) => {
        const params = new URLSearchParams(String(init?.body ?? ''));
        capturedRemoteIp = params.get('remoteip') ?? '';
        assert.equal(params.get('response'), 'valid-turnstile-token');
        return Response.json({
          success: true,
          hostname: 'identity-portal.tupynambalucas.dev',
          action: 'portal-preclearance',
        });
      }
    );

    assert.equal(okRes.status, 200);
    assert.equal(capturedRemoteIp, '203.0.113.42');
    const body = (await okRes.json()) as {
      verified: boolean;
      hostname: string;
      action: string;
    };
    assert.equal(body.verified, true);
    assert.equal(body.hostname, 'identity-portal.tupynambalucas.dev');
    assert.equal(body.action, 'portal-preclearance');
  });
});

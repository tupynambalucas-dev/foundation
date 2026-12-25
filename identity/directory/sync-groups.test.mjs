import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { computeGroupDiff, parseMapping } from './sync-groups.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));

describe('Cloud Identity Group Reconciler (sync-groups.mjs)', () => {
  it('parses the canonical mapping.yaml SSOT with all 9 teams and Tier-0 protections', async () => {
    const raw = await readFile(resolve(__dirname, 'mapping.yaml'), 'utf8');
    const mapping = parseMapping(raw);

    assert.equal(mapping.githubOrg, 'tupynambalucas-dev');
    assert.equal(mapping.cloudIdentityDomain, 'tupynambalucas.dev');
    assert.equal(mapping.syncedTeams.length, 9);
    assert.ok(mapping.protectedTier0Groups.includes('gcp-org-admins@tupynambalucas.dev'));
    assert.ok(mapping.protectedAccounts.includes('admin@tupynambalucas.dev'));
  });

  it('computes idempotent add/remove diffs while protecting break-glass accounts', () => {
    const mapping = {
      githubOrg: 'tupynambalucas-dev',
      cloudIdentityDomain: 'tupynambalucas.dev',
      protectedAccounts: ['admin@tupynambalucas.dev'],
      protectedTier0Groups: ['gcp-org-admins@tupynambalucas.dev'],
      githubToCloudIdentity: { tupynambalucas: 'tupynamba@tupynambalucas.dev' },
      staticMembers: { engineering: ['vitoria@tupynambalucas.dev'] },
      syncedTeams: ['engineering'],
    };

    const diff = computeGroupDiff({
      teamSlug: 'engineering',
      groupEmail: 'engineering@tupynambalucas.dev',
      githubLogins: ['tupynambalucas'],
      currentMembers: [
        { email: 'admin@tupynambalucas.dev', membershipName: 'groups/1/memberships/admin' },
        { email: 'stale@tupynambalucas.dev', membershipName: 'groups/1/memberships/stale' },
      ],
      mapping,
    });

    assert.deepEqual(diff.toAdd, ['tupynamba@tupynambalucas.dev', 'vitoria@tupynambalucas.dev']);
    assert.deepEqual(diff.toRemove, [
      { email: 'stale@tupynambalucas.dev', membershipName: 'groups/1/memberships/stale' },
    ]);
  });

  it('blocks reconciliation of protected Tier-0 IAM groups', () => {
    const mapping = {
      protectedTier0Groups: ['gcp-org-admins@tupynambalucas.dev'],
      protectedAccounts: [],
      githubToCloudIdentity: {},
      staticMembers: {},
    };

    assert.throws(
      () =>
        computeGroupDiff({
          teamSlug: 'gcp-org-admins',
          groupEmail: 'gcp-org-admins@tupynambalucas.dev',
          githubLogins: [],
          currentMembers: [],
          mapping,
        }),
      /protected Tier-0 group/
    );
  });

  it('triggers anti-lockout circuit breaker when desired set is empty on populated group', () => {
    const mapping = {
      protectedTier0Groups: [],
      protectedAccounts: [],
      githubToCloudIdentity: {},
      staticMembers: {},
    };

    assert.throws(
      () =>
        computeGroupDiff({
          teamSlug: 'engineering',
          groupEmail: 'engineering@tupynambalucas.dev',
          githubLogins: [],
          currentMembers: [
            { email: 'a@tupynambalucas.dev', membershipName: 'groups/1/memberships/a' },
            { email: 'b@tupynambalucas.dev', membershipName: 'groups/1/memberships/b' },
          ],
          mapping,
        }),
      /Circuit breaker triggered/
    );
  });
});

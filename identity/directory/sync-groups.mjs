#!/usr/bin/env node
/**
 * Declarative GitHub Teams -> Cloud Identity Groups reconciler.
 *
 * Security invariants:
 * - Keyless OIDC via GCP Workload Identity Federation (Groups Administrator, zero DWD).
 * - Never touches Tier-0 flat IAM groups (protectedTier0Groups).
 * - Never removes protectedAccounts (anti-lockout).
 * - Circuit breaker aborts before removing all members if GitHub returns an empty team
 *   for a group that currently has members (protects against upstream API glitches).
 * - Defaults to --dry-run unless --apply is explicitly passed.
 */

import { readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DEFAULT_MAPPING_PATH = resolve(__dirname, 'mapping.yaml');

function unquote(val) {
  const trimmed = val.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}

function parseSimpleYaml(raw) {
  const result = {};
  const lines = raw.split(/\r?\n/);
  let currentSection = null;
  let currentSubKey = null;

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed || trimmed.startsWith('#')) {
      continue;
    }

    const indent = rawLine.length - rawLine.trimStart().length;

    if (indent === 0) {
      currentSubKey = null;
      const sep = trimmed.indexOf(':');
      if (sep === -1) {
        continue;
      }
      const key = unquote(trimmed.slice(0, sep));
      const rest = trimmed.slice(sep + 1).trim();
      if (rest) {
        result[key] = unquote(rest);
        currentSection = null;
      } else {
        currentSection = key;
        result[key] = null;
      }
      continue;
    }

    if (!currentSection) {
      continue;
    }

    if (indent === 2) {
      if (trimmed.startsWith('- ')) {
        if (!Array.isArray(result[currentSection])) {
          result[currentSection] = [];
        }
        result[currentSection].push(unquote(trimmed.slice(2)));
        currentSubKey = null;
      } else {
        const sep = trimmed.indexOf(':');
        if (sep === -1) {
          continue;
        }
        if (result[currentSection] === null || Array.isArray(result[currentSection])) {
          result[currentSection] = {};
        }
        const subKey = unquote(trimmed.slice(0, sep));
        const rest = trimmed.slice(sep + 1).trim();
        if (rest) {
          result[currentSection][subKey] = unquote(rest);
          currentSubKey = null;
        } else {
          result[currentSection][subKey] = [];
          currentSubKey = subKey;
        }
      }
      continue;
    }

    if (indent >= 4 && currentSubKey && trimmed.startsWith('- ')) {
      result[currentSection][currentSubKey].push(unquote(trimmed.slice(2)));
    }
  }

  return result;
}

export function parseMapping(raw) {
  const withoutComments = raw
    .split(/\r?\n/)
    .filter((line) => !line.trim().startsWith('#'))
    .join('\n')
    .trim();

  const parsed = withoutComments.startsWith('{')
    ? JSON.parse(withoutComments)
    : parseSimpleYaml(raw);

  if (!parsed.githubOrg || !parsed.cloudIdentityDomain || !Array.isArray(parsed.syncedTeams)) {
    throw new Error(
      'Invalid mapping.yaml: missing githubOrg, cloudIdentityDomain, or syncedTeams.'
    );
  }
  return parsed;
}

export function computeGroupDiff({ teamSlug, groupEmail, githubLogins, currentMembers, mapping }) {
  const protectedGroups = new Set((mapping.protectedTier0Groups ?? []).map((g) => g.toLowerCase()));
  if (protectedGroups.has(groupEmail.toLowerCase())) {
    throw new Error(`Refusing to reconcile protected Tier-0 group: ${groupEmail}`);
  }

  const protectedAccounts = new Set((mapping.protectedAccounts ?? []).map((e) => e.toLowerCase()));
  const loginMap = mapping.githubToCloudIdentity ?? {};
  const staticList = mapping.staticMembers?.[teamSlug] ?? [];

  const desiredSet = new Set();
  for (const login of githubLogins) {
    const mapped = loginMap[login];
    if (mapped) {
      desiredSet.add(mapped.toLowerCase());
    }
  }
  for (const staticEmail of staticList) {
    desiredSet.add(staticEmail.toLowerCase());
  }

  const currentMap = new Map(currentMembers.map((m) => [m.email.toLowerCase(), m.membershipName]));

  // Circuit breaker: abort if GitHub returned zero mapped members while live group has >1 member
  if (desiredSet.size === 0 && currentMap.size > 1) {
    throw new Error(
      `Circuit breaker triggered for ${groupEmail}: desired set is empty while live group has ${currentMap.size} members.`
    );
  }

  const toAdd = [];
  for (const email of desiredSet) {
    if (!currentMap.has(email)) {
      toAdd.push(email);
    }
  }

  const toRemove = [];
  for (const [email, membershipName] of currentMap.entries()) {
    if (!desiredSet.has(email) && !protectedAccounts.has(email)) {
      toRemove.push({ email, membershipName });
    }
  }

  return { teamSlug, groupEmail, desired: [...desiredSet].sort(), toAdd: toAdd.sort(), toRemove };
}

async function fetchJson(url, token, options = {}) {
  const res = await fetch(url, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/json',
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...(options.headers ?? {}),
    },
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`HTTP ${res.status} for ${url}: ${body.slice(0, 300)}`);
  }
  return res.status === 204 ? null : res.json();
}

async function fetchGitHubTeamMembers(org, teamSlug, token) {
  const members = [];
  let page = 1;
  while (true) {
    const url = `https://api.github.com/orgs/${encodeURIComponent(org)}/teams/${encodeURIComponent(teamSlug)}/members?per_page=100&page=${page}`;
    const batch = await fetchJson(url, token, {
      headers: { 'X-GitHub-Api-Version': '2026-03-10' },
    });
    members.push(...batch.map((u) => u.login));
    if (batch.length < 100) break;
    page += 1;
  }
  return members;
}

async function lookupCloudIdentityGroup(groupEmail, googleToken) {
  const url = `https://cloudidentity.googleapis.com/v1/groups:lookup?groupKey.id=${encodeURIComponent(groupEmail)}`;
  const data = await fetchJson(url, googleToken);
  return data.name; // e.g., groups/0123456789
}

async function listCloudIdentityMembers(groupName, googleToken) {
  const members = [];
  let pageToken = '';
  while (true) {
    const query = pageToken
      ? `?pageSize=100&pageToken=${encodeURIComponent(pageToken)}`
      : '?pageSize=100';
    const url = `https://cloudidentity.googleapis.com/v1/${groupName}/memberships${query}`;
    const data = await fetchJson(url, googleToken);
    for (const m of data.memberships ?? []) {
      const email = m.preferredMemberKey?.id;
      if (email) {
        members.push({ email, membershipName: m.name });
      }
    }
    if (!data.nextPageToken) break;
    pageToken = data.nextPageToken;
  }
  return members;
}

async function addCloudIdentityMember(groupName, email, googleToken) {
  const url = `https://cloudidentity.googleapis.com/v1/${groupName}/memberships`;
  return fetchJson(url, googleToken, {
    method: 'POST',
    body: JSON.stringify({
      preferredMemberKey: { id: email },
      roles: [{ name: 'MEMBER' }],
    }),
  });
}

async function removeCloudIdentityMember(membershipName, googleToken) {
  const url = `https://cloudidentity.googleapis.com/v1/${membershipName}`;
  return fetchJson(url, googleToken, { method: 'DELETE' });
}

async function main() {
  const args = new Set(process.argv.slice(2));
  const apply = args.has('--apply');
  const mappingPath = process.env.MAPPING_FILE || DEFAULT_MAPPING_PATH;
  const githubToken = process.env.GITHUB_TOKEN;
  const googleToken = process.env.GOOGLE_ACCESS_TOKEN;

  if (!githubToken || !googleToken) {
    throw new Error(
      'Both GITHUB_TOKEN and GOOGLE_ACCESS_TOKEN environment variables are required.'
    );
  }

  const raw = await readFile(mappingPath, 'utf8');
  const mapping = parseMapping(raw);

  const summary = [];
  for (const teamSlug of mapping.syncedTeams) {
    const groupEmail = `${teamSlug}@${mapping.cloudIdentityDomain}`;
    const githubLogins = await fetchGitHubTeamMembers(mapping.githubOrg, teamSlug, githubToken);
    const groupName = await lookupCloudIdentityGroup(groupEmail, googleToken);
    const currentMembers = await listCloudIdentityMembers(groupName, googleToken);

    const diff = computeGroupDiff({
      teamSlug,
      groupEmail,
      githubLogins,
      currentMembers,
      mapping,
    });

    if (apply) {
      for (const email of diff.toAdd) {
        await addCloudIdentityMember(groupName, email, googleToken);
      }
      for (const item of diff.toRemove) {
        await removeCloudIdentityMember(item.membershipName, googleToken);
      }
    }

    summary.push({
      group: groupEmail,
      mode: apply ? 'APPLY' : 'DRY-RUN',
      desiredCount: diff.desired.length,
      added: diff.toAdd,
      removed: diff.toRemove.map((r) => r.email),
    });
  }

  console.log(JSON.stringify({ mode: apply ? 'APPLY' : 'DRY-RUN', results: summary }, null, 2));
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((err) => {
    console.error(`[sync-groups] Fatal error: ${err.message}`);
    process.exit(1);
  });
}

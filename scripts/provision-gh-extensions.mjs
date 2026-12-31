#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const EXTENSIONS_DIR = path.join(REPO_ROOT, 'extensions');
const LICENSE_PATH = path.join(REPO_ROOT, 'LICENSE');

const EXTENSION_NAME_REGEX = /^gh-[a-z0-9][a-z0-9-]*$/;
const DEFAULT_OWNER = process.env.GH_ORG_OWNER || 'tupynambalucas-dev';
const SOURCE_REPO = process.env.GH_SOURCE_REPO || 'tupynambalucas-dev/foundation';
const REQUIRED_TOPICS = ['gh-extension', 'github-cli', 'foundation-distribution'];
const RULESET_NAME = 'Protect default branch';

function parseArgs(argv) {
  let dryRun = String(process.env.DRY_RUN || 'true').toLowerCase() !== 'false';
  let extension = (process.env.TARGET_EXTENSION || '').trim();
  let owner = DEFAULT_OWNER;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--dry-run') {
      dryRun = true;
    } else if (arg === '--apply') {
      dryRun = false;
    } else if (arg === '--extension' && argv[i + 1]) {
      extension = argv[i + 1].trim();
      i += 1;
    } else if (arg === '--owner' && argv[i + 1]) {
      owner = argv[i + 1].trim();
      i += 1;
    }
  }

  return { dryRun, extension, owner };
}

function discoverExtensions(filterExtension) {
  if (!fs.existsSync(EXTENSIONS_DIR)) {
    throw new Error(`Extensions directory not found: ${EXTENSIONS_DIR}`);
  }

  const entries = fs
    .readdirSync(EXTENSIONS_DIR, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && entry.name.startsWith('gh-'))
    .map((entry) => entry.name)
    .filter((name) => fs.existsSync(path.join(EXTENSIONS_DIR, name, 'go.mod')))
    .sort();

  for (const name of entries) {
    if (!EXTENSION_NAME_REGEX.test(name)) {
      throw new Error(`Invalid GitHub CLI extension directory name: ${name}`);
    }
  }

  if (filterExtension) {
    if (!EXTENSION_NAME_REGEX.test(filterExtension)) {
      throw new Error(`Invalid --extension filter: ${filterExtension}`);
    }
    if (!entries.includes(filterExtension)) {
      throw new Error(
        `Extension '${filterExtension}' not found under extensions/ (discovered: ${entries.join(', ')})`
      );
    }
    return [filterExtension];
  }

  if (entries.length === 0) {
    throw new Error('No extensions/gh-*/go.mod modules discovered.');
  }

  return entries;
}

function buildShowcaseReadme(owner, extName) {
  const shortName = extName.replace(/^gh-/, '');
  return `# ${extName}

Precompiled GitHub CLI (\`gh\`) extension distributed from [\`${SOURCE_REPO}\`](https://github.com/${SOURCE_REPO}/tree/main/extensions/${extName}).

## Installation

\`\`\`bash
gh extension install ${owner}/${extName}
\`\`\`

## Upgrade

\`\`\`bash
gh extension upgrade ${shortName}
\`\`\`

## Usage

\`\`\`bash
gh ${shortName} --help
\`\`\`

## Source Code & Issue Tracking

This repository is a thin distribution channel for precompiled release binaries. All Go source code, automated tests, Pull Requests, and issue tracking live centrally in [\`${SOURCE_REPO}/extensions/${extName}\`](https://github.com/${SOURCE_REPO}/tree/main/extensions/${extName}).

## License

Licensed under the [Apache License 2.0](./LICENSE).
`;
}

async function ghRequest(token, method, apiPath, body) {
  const res = await fetch(`https://api.github.com${apiPath}`, {
    method,
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${token}`,
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'tupynambalucas-org-provisioner/1.0',
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    redirect: 'manual',
  });

  if (res.status >= 300 && res.status < 400) {
    return {
      status: res.status,
      ok: false,
      json: null,
      text: `Redirected to ${res.headers.get('location') ?? 'unknown'}`,
    };
  }

  const text = await res.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = null;
  }

  return { status: res.status, ok: res.ok, json, text };
}

async function syncRepoFile({ token, owner, repo, filePath, desiredContent, dryRun }) {
  const existing = await ghRequest(
    token,
    'GET',
    `/repos/${owner}/${repo}/contents/${encodeURIComponent(filePath)}`
  );

  let existingSha = undefined;
  if (existing.ok && existing.json && typeof existing.json.content === 'string') {
    const currentContent = Buffer.from(existing.json.content, 'base64').toString('utf8');
    if (currentContent.replace(/\r\n/g, '\n') === desiredContent.replace(/\r\n/g, '\n')) {
      return 'unchanged';
    }
    existingSha = existing.json.sha;
  } else if (existing.status !== 404) {
    throw new Error(
      `Failed reading ${owner}/${repo}:${filePath} (HTTP ${existing.status}): ${existing.text}`
    );
  }

  if (dryRun) {
    return existingSha ? 'would-update' : 'would-create';
  }

  const putRes = await ghRequest(
    token,
    'PUT',
    `/repos/${owner}/${repo}/contents/${encodeURIComponent(filePath)}`,
    {
      message: existingSha
        ? `chore(distribution): sync ${filePath} from ${SOURCE_REPO}`
        : `chore(distribution): initialize ${filePath} from ${SOURCE_REPO}`,
      content: Buffer.from(desiredContent, 'utf8').toString('base64'),
      ...(existingSha ? { sha: existingSha } : {}),
    }
  );

  if (!putRes.ok) {
    throw new Error(
      `Failed writing ${owner}/${repo}:${filePath} (HTTP ${putRes.status}): ${putRes.text}`
    );
  }

  return existingSha ? 'updated' : 'created';
}

async function reconcileExtension({ token, owner, extName, licenseText, dryRun }) {
  const actions = [];
  const description = `Precompiled GitHub CLI extension (${extName}) distributed from ${SOURCE_REPO}`;
  const repoRes = await ghRequest(token, 'GET', `/repos/${owner}/${extName}`);

  const isRedirect = repoRes.status >= 300 && repoRes.status < 400;
  const isNameMismatch =
    repoRes.ok &&
    typeof repoRes.json?.name === 'string' &&
    repoRes.json.name.toLowerCase() !== extName.toLowerCase();

  let repoExists = repoRes.ok && !isNameMismatch;
  let status = 'exists';

  if (!repoExists && repoRes.status !== 404 && !isRedirect && !isNameMismatch) {
    throw new Error(
      `Failed checking ${owner}/${extName} (HTTP ${repoRes.status}): ${repoRes.text}`
    );
  }

  if (!repoExists) {
    if (dryRun) {
      return {
        extension: extName,
        status: 'dry-run (would create)',
        details: 'Would create public repo, topics, README.md, LICENSE, custom properties, ruleset',
      };
    }

    const createRes = await ghRequest(token, 'POST', `/orgs/${owner}/repos`, {
      name: extName,
      description,
      private: false,
      auto_init: true,
      has_issues: false,
      has_projects: false,
      has_wiki: false,
      delete_branch_on_merge: true,
    });

    if (!createRes.ok) {
      throw new Error(
        `Failed creating ${owner}/${extName} (HTTP ${createRes.status}): ${createRes.text}`
      );
    }

    repoExists = true;
    status = 'created';
    actions.push('repo:created');
  } else {
    const repo = repoRes.json;
    const needsSettingsPatch =
      repo.description !== description ||
      repo.has_issues !== false ||
      repo.has_projects !== false ||
      repo.has_wiki !== false ||
      repo.delete_branch_on_merge !== true;

    if (needsSettingsPatch) {
      if (dryRun) {
        actions.push('settings:would-update');
      } else {
        const patchRes = await ghRequest(token, 'PATCH', `/repos/${owner}/${extName}`, {
          description,
          has_issues: false,
          has_projects: false,
          has_wiki: false,
          delete_branch_on_merge: true,
        });
        if (!patchRes.ok) {
          throw new Error(
            `Failed updating settings on ${owner}/${extName} (HTTP ${patchRes.status}): ${patchRes.text}`
          );
        }
        status = 'updated';
        actions.push('settings:updated');
      }
    }
  }

  // Ensure topics
  const topicsRes = await ghRequest(token, 'GET', `/repos/${owner}/${extName}/topics`);
  const currentTopics = Array.isArray(topicsRes.json?.names) ? topicsRes.json.names : [];
  const mergedTopics = Array.from(new Set([...currentTopics, ...REQUIRED_TOPICS])).sort();
  const topicsDrifted =
    mergedTopics.length !== currentTopics.length ||
    mergedTopics.some((t) => !currentTopics.includes(t));

  if (topicsDrifted) {
    if (dryRun) {
      actions.push('topics:would-update');
    } else {
      const putTopics = await ghRequest(token, 'PUT', `/repos/${owner}/${extName}/topics`, {
        names: mergedTopics,
      });
      if (!putTopics.ok) {
        throw new Error(
          `Failed updating topics on ${owner}/${extName} (HTTP ${putTopics.status}): ${putTopics.text}`
        );
      }
      if (status === 'exists') status = 'updated';
      actions.push('topics:updated');
    }
  }

  // Sync README.md and LICENSE
  const readmeState = await syncRepoFile({
    token,
    owner,
    repo: extName,
    filePath: 'README.md',
    desiredContent: buildShowcaseReadme(owner, extName),
    dryRun,
  });
  if (readmeState !== 'unchanged') {
    if (!dryRun && status === 'exists') status = 'updated';
    actions.push(`README.md:${readmeState}`);
  }

  const licenseState = await syncRepoFile({
    token,
    owner,
    repo: extName,
    filePath: 'LICENSE',
    desiredContent: licenseText,
    dryRun,
  });
  if (licenseState !== 'unchanged') {
    if (!dryRun && status === 'exists') status = 'updated';
    actions.push(`LICENSE:${licenseState}`);
  }

  // Ensure real organization custom properties
  if (dryRun) {
    actions.push('custom-properties:checked');
  } else {
    const propsRes = await ghRequest(
      token,
      'PATCH',
      `/repos/${owner}/${extName}/properties/values`,
      {
        properties: [
          { property_name: 'tier', value: 'core' },
          { property_name: 'release_engine', value: 'none' },
          { property_name: 'visibility_policy', value: 'public-oss' },
          { property_name: 'criticality', value: 'p2-tooling' },
        ],
      }
    );
    if (!propsRes.ok) {
      throw new Error(
        `Failed setting custom properties on ${owner}/${extName} (HTTP ${propsRes.status}): ${propsRes.text}`
      );
    }
    actions.push('custom-properties:synced');
  }

  // Ensure default branch protection ruleset
  const rulesetsRes = await ghRequest(token, 'GET', `/repos/${owner}/${extName}/rulesets`);
  const rulesets = Array.isArray(rulesetsRes.json) ? rulesetsRes.json : [];
  const hasProtection = rulesets.some((r) => r.name === RULESET_NAME);

  if (!hasProtection) {
    if (dryRun) {
      actions.push('ruleset:would-create');
    } else {
      const createRuleset = await ghRequest(token, 'POST', `/repos/${owner}/${extName}/rulesets`, {
        name: RULESET_NAME,
        target: 'branch',
        enforcement: 'active',
        conditions: {
          ref_name: {
            include: ['~DEFAULT_BRANCH'],
            exclude: [],
          },
        },
        rules: [{ type: 'deletion' }, { type: 'non_fast_forward' }],
      });
      if (!createRuleset.ok) {
        throw new Error(
          `Failed creating ruleset on ${owner}/${extName} (HTTP ${createRuleset.status}): ${createRuleset.text}`
        );
      }
      if (status === 'exists') status = 'updated';
      actions.push('ruleset:created');
    }
  }

  return {
    extension: extName,
    status: dryRun && actions.length > 0 ? 'dry-run' : status,
    details: actions.length > 0 ? actions.join(', ') : 'in-sync',
  };
}

function writeSummary(results, dryRun) {
  const lines = [
    `### GitHub CLI Extension Provisioning Summary (${dryRun ? 'dry-run' : 'apply'})`,
    '',
    '| Extension | Status | Details |',
    '| :--- | :---: | :--- |',
    ...results.map((r) => `| \`${r.extension}\` | \`${r.status}\` | ${r.details} |`),
    '',
  ];
  const output = lines.join('\n');
  console.log(output);

  const summaryFile = process.env.GITHUB_STEP_SUMMARY;
  if (summaryFile) {
    fs.appendFileSync(summaryFile, `${output}\n`, 'utf8');
  }
}

async function main() {
  const { dryRun, extension, owner } = parseArgs(process.argv.slice(2));
  const extensions = discoverExtensions(extension);
  const token = process.env.GH_TOKEN || process.env.GITHUB_TOKEN || '';

  if (!token) {
    if (dryRun) {
      const results = extensions.map((ext) => ({
        extension: ext,
        status: 'dry-run (offline)',
        details: `Discovered extensions/${ext}/go.mod (no GH_TOKEN provided; skipped live API checks)`,
      }));
      writeSummary(results, true);
      return;
    }
    throw new Error('GH_TOKEN is required when running in apply mode.');
  }

  const licenseText = fs.readFileSync(LICENSE_PATH, 'utf8');
  const results = [];

  for (const extName of extensions) {
    const result = await reconcileExtension({
      token,
      owner,
      extName,
      licenseText,
      dryRun,
    });
    results.push(result);
  }

  writeSummary(results, dryRun);
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : String(err));
  process.exit(1);
});

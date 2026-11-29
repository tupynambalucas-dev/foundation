export interface InfisicalUpsertParams {
  apiUrl?: string;
  clientId: string;
  clientSecret: string;
  projectId: string;
  environment: string;
  secretPath: string;
  secrets: Record<string, string>;
}

export interface InfisicalListParams {
  apiUrl?: string;
  clientId: string;
  clientSecret: string;
  projectId: string;
  environment: string;
  secretPath: string;
}

interface CachedToken {
  accessToken: string;
  expiresAtMs: number;
}

const TOKEN_CACHE_TTL_MS = 60_000;
const tokenCache = new Map<string, CachedToken>();

/**
 * Exchanges Infisical Universal Auth credentials for an ephemeral machine access token.
 * Caches tokens in memory for 60 seconds per (apiUrl, clientId) pair.
 */
async function loginUniversalAuth(
  apiUrl: string,
  clientId: string,
  clientSecret: string,
  fetcher: typeof fetch = fetch
): Promise<string> {
  const cacheKey = `${apiUrl}|${clientId}`;
  const cached = tokenCache.get(cacheKey);
  if (cached && cached.expiresAtMs > Date.now()) {
    return cached.accessToken;
  }

  const response = await fetcher(`${apiUrl}/api/v1/auth/universal-auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ clientId, clientSecret }),
  });

  if (!response.ok) {
    throw new Error(`Infisical Universal Auth failed with HTTP ${response.status}.`);
  }

  const data = (await response.json()) as { accessToken?: string };
  if (!data.accessToken) {
    throw new Error('Infisical Universal Auth response missing accessToken.');
  }

  tokenCache.set(cacheKey, {
    accessToken: data.accessToken,
    expiresAtMs: Date.now() + TOKEN_CACHE_TTL_MS,
  });
  return data.accessToken;
}

/**
 * Lists secrets at a given Infisical folder path and returns a key-value map.
 * Returns an empty object when the folder does not exist (HTTP 404).
 */
export async function listInfisicalSecrets(
  params: InfisicalListParams,
  fetcher: typeof fetch = fetch
): Promise<Record<string, string>> {
  const apiUrl = (params.apiUrl || 'https://app.infisical.com').replace(/\/+$/, '');
  const accessToken = await loginUniversalAuth(apiUrl, params.clientId, params.clientSecret, fetcher);

  const query = new URLSearchParams({
    workspaceId: params.projectId,
    environment: params.environment,
    secretPath: params.secretPath,
    expandSecretReferences: 'true',
  });

  const response = await fetcher(`${apiUrl}/api/v3/secrets/raw?${query.toString()}`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: 'application/json',
    },
  });

  if (response.status === 404) {
    return {};
  }

  if (!response.ok) {
    throw new Error(`Infisical list secrets failed for '${params.secretPath}' (HTTP ${response.status}).`);
  }

  const data = (await response.json()) as {
    secrets?: Array<{ secretKey?: string; secretValue?: string }>;
  };

  const result: Record<string, string> = {};
  for (const item of data.secrets || []) {
    if (item.secretKey && typeof item.secretValue === 'string') {
      result[item.secretKey] = item.secretValue;
    }
  }
  return result;
}

/**
 * Ensures the target secretPath folder hierarchy exists in Infisical Cloud before upserting secrets.
 * Idempotently ignores HTTP 400/409 responses when a folder segment already exists.
 */
async function ensureInfisicalFolder(
  apiUrl: string,
  accessToken: string,
  projectId: string,
  environment: string,
  secretPath: string
): Promise<void> {
  const segments = secretPath.split('/').filter(Boolean);
  let currentPath = '/';

  for (const name of segments) {
    const res = await fetch(`${apiUrl}/api/v1/folders`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        workspaceId: projectId,
        environment,
        name,
        path: currentPath,
      }),
    });

    if (!res.ok && res.status !== 400 && res.status !== 409) {
      throw new Error(`Infisical folder creation failed for '${currentPath}${name}' (HTTP ${res.status}).`);
    }

    currentPath = currentPath === '/' ? `/${name}` : `${currentPath}/${name}`;
  }
}

/**
 * Upserts secrets in Infisical Cloud (creates or updates each secret key without logging values).
 */
export async function upsertInfisicalSecrets(params: InfisicalUpsertParams): Promise<string[]> {
  const apiUrl = (params.apiUrl || 'https://app.infisical.com').replace(/\/+$/, '');
  const accessToken = await loginUniversalAuth(apiUrl, params.clientId, params.clientSecret);
  await ensureInfisicalFolder(apiUrl, accessToken, params.projectId, params.environment, params.secretPath);
  const upsertedKeys: string[] = [];

  for (const [secretKey, secretValue] of Object.entries(params.secrets)) {
    const baseBody = {
      workspaceId: params.projectId,
      environment: params.environment,
      secretPath: params.secretPath,
      secretValue,
      type: 'shared',
    };

    const createRes = await fetch(
      `${apiUrl}/api/v3/secrets/raw/${encodeURIComponent(secretKey)}`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(baseBody),
      }
    );

    if (createRes.ok) {
      upsertedKeys.push(secretKey);
      continue;
    }

    const updateRes = await fetch(
      `${apiUrl}/api/v3/secrets/raw/${encodeURIComponent(secretKey)}`,
      {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(baseBody),
      }
    );

    if (!updateRes.ok) {
      throw new Error(`Infisical upsert failed for key '${secretKey}' (HTTP ${updateRes.status}).`);
    }
    upsertedKeys.push(secretKey);
  }

  return upsertedKeys;
}

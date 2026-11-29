import type { PortalEnv } from '../types';

const TURNSTILE_SITEVERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
const MAX_TURNSTILE_TOKEN_LENGTH = 2048;

export interface TurnstileSiteverifyResponse {
  success: boolean;
  hostname?: string;
  action?: string;
  cdata?: string;
  'error-codes'?: string[];
}

export interface TurnstileVerificationOutcome {
  verified: boolean;
  hostname?: string;
  action?: string;
  reason?: string;
}

function parseExpectedHostnames(raw?: string): Set<string> {
  return new Set(
    (raw ?? '')
      .split(',')
      .map((item) => item.trim().toLowerCase())
      .filter(Boolean)
  );
}

/**
 * Validates a Cloudflare Turnstile token server-side using the canonical Workers
 * siteverify idiom (POST form-urlencoded, 10s timeout, hostname + action + remoteip check).
 */
export async function verifyTurnstileToken(
  token: string,
  request: Request,
  env?: PortalEnv,
  expectedAction?: string,
  fetcher: typeof fetch = fetch
): Promise<TurnstileVerificationOutcome> {
  const secret = env?.TURNSTILE_SECRET?.trim();
  const expectedHostnames = parseExpectedHostnames(env?.TURNSTILE_HOSTNAMES);

  if (!secret || expectedHostnames.size === 0) {
    return {
      verified: false,
      reason: 'Turnstile server verification is not configured.',
    };
  }

  if (
    typeof token !== 'string' ||
    token.trim().length === 0 ||
    token.length > MAX_TURNSTILE_TOKEN_LENGTH
  ) {
    return {
      verified: false,
      reason: 'Missing or invalid Turnstile token.',
    };
  }

  let result: TurnstileSiteverifyResponse;
  try {
    const response = await fetcher(TURNSTILE_SITEVERIFY_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      signal: AbortSignal.timeout(10_000),
      body: new URLSearchParams({
        secret,
        response: token.trim(),
        remoteip: request.headers.get('CF-Connecting-IP') ?? '',
      }),
    });

    if (!response.ok) {
      return {
        verified: false,
        reason: `Turnstile siteverify returned HTTP ${response.status}.`,
      };
    }

    result = (await response.json()) as TurnstileSiteverifyResponse;
  } catch {
    return {
      verified: false,
      reason: 'Turnstile siteverify request failed.',
    };
  }

  const normalizedHostname = (result.hostname ?? '').trim().toLowerCase();
  if (!result.success || !expectedHostnames.has(normalizedHostname)) {
    return {
      verified: false,
      reason: 'Turnstile verification failed or hostname mismatch.',
    };
  }

  if (expectedAction && result.action !== expectedAction) {
    return {
      verified: false,
      reason: 'Turnstile action mismatch.',
    };
  }

  return {
    verified: true,
    hostname: normalizedHostname,
    action: result.action,
  };
}

/**
 * Handles POST /api/turnstile/verify to validate a Turnstile client token server-side.
 */
export async function handleTurnstileVerify(
  request: Request,
  env?: PortalEnv,
  fetcher: typeof fetch = fetch
): Promise<Response> {
  if (request.method !== 'POST') {
    return Response.json({ verified: false, error: 'Method not allowed.' }, { status: 405 });
  }

  let token = request.headers.get('X-Turnstile-Token') ?? '';
  let action: string | undefined;
  const contentType = request.headers.get('Content-Type') ?? '';

  if (!token) {
    try {
      if (contentType.includes('application/json')) {
        const body = (await request.json()) as {
          token?: string;
          action?: string;
          'cf-turnstile-response'?: string;
        };
        token = body.token ?? body['cf-turnstile-response'] ?? '';
        action = typeof body.action === 'string' && body.action.trim() ? body.action.trim() : undefined;
      } else if (
        contentType.includes('application/x-www-form-urlencoded') ||
        contentType.includes('multipart/form-data')
      ) {
        const form = await request.formData();
        const formToken = form.get('cf-turnstile-response');
        const formAction = form.get('action');
        if (typeof formToken === 'string') {
          token = formToken;
        }
        if (typeof formAction === 'string' && formAction.trim()) {
          action = formAction.trim();
        }
      }
    } catch {
      return Response.json({ verified: false, error: 'Invalid request payload.' }, { status: 400 });
    }
  }

  const outcome = await verifyTurnstileToken(token, request, env, action, fetcher);
  if (!outcome.verified) {
    return Response.json(
      { verified: false, error: outcome.reason ?? 'Turnstile verification failed.' },
      { status: 403 }
    );
  }

  return Response.json(
    {
      verified: true,
      hostname: outcome.hostname,
      action: outcome.action,
    },
    { status: 200 }
  );
}

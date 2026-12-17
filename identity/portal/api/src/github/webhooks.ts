import {
  CheckWebhookPayloadSchema,
  GITHUB_ORG_SLUG,
  InstallationWebhookPayloadSchema,
  PullRequestWebhookPayloadSchema,
} from '@tupynambalucas-dev/identity-portal-core';
import type { PortalEnv, PrGateParams } from '../types';
import { buildWorkflowInstanceId, verifyGitHubWebhookSignature } from './signature';

const TRIGGER_PR_ACTIONS = new Set([
  'opened',
  'synchronize',
  'reopened',
  'edited',
  'ready_for_review',
]);
const ALLOWED_CHECK_CONCLUSIONS = new Set(['success', 'neutral', 'skipped']);

async function enqueuePrWorkflow(
  env: PortalEnv,
  params: PrGateParams
): Promise<{ status: number; body: Record<string, unknown> }> {
  const instanceId = buildWorkflowInstanceId(
    params.repo,
    params.pullNumber,
    params.headSha,
    params.deliveryId
  );

  try {
    const instance = await env.PR_GATE_WORKFLOW.create({
      id: instanceId,
      params,
    });
    return {
      status: 202,
      body: {
        accepted: true,
        instanceId: instance.id,
        repo: params.repo,
        pullNumber: params.pullNumber,
      },
    };
  } catch (err) {
    if (err instanceof Error && err.message.includes('(instance.already_exists)')) {
      return {
        status: 200,
        body: { accepted: true, duplicate: true, instanceId },
      };
    }
    throw err;
  }
}

/**
 * Handles POST /webhooks/github with strict constant-time HMAC-SHA256 verification and Zod payload parsing.
 */
export async function handleGitHubWebhook(request: Request, env: PortalEnv): Promise<Response> {
  if (request.method !== 'POST') {
    return Response.json({ error: 'Method not allowed' }, { status: 405 });
  }

  if (!env.GITHUB_WEBHOOK_SECRET) {
    return Response.json({ error: 'GITHUB_WEBHOOK_SECRET is not configured.' }, { status: 500 });
  }

  const rawBody = await request.arrayBuffer();
  const signatureHeader = request.headers.get('X-Hub-Signature-256');
  const isValid = await verifyGitHubWebhookSignature(
    rawBody,
    signatureHeader,
    env.GITHUB_WEBHOOK_SECRET
  );

  if (!isValid) {
    return Response.json({ error: 'Invalid or missing X-Hub-Signature-256.' }, { status: 401 });
  }

  const eventType = request.headers.get('X-GitHub-Event') || 'unknown';
  const deliveryId = request.headers.get('X-GitHub-Delivery') || crypto.randomUUID();

  let payload: unknown;
  try {
    payload = JSON.parse(new TextDecoder().decode(rawBody));
  } catch {
    return Response.json({ error: 'Invalid JSON payload.' }, { status: 400 });
  }

  if (eventType === 'ping') {
    return Response.json({ ok: true, event: 'ping', deliveryId }, { status: 200 });
  }

  if (eventType === 'pull_request') {
    const parsed = PullRequestWebhookPayloadSchema.safeParse(payload);
    if (!parsed.success) {
      return Response.json({ error: 'Invalid pull_request webhook payload.' }, { status: 400 });
    }
    const prEvent = parsed.data;
    if (!prEvent.action || !TRIGGER_PR_ACTIONS.has(prEvent.action)) {
      return Response.json(
        { ignored: true, reason: `PR action '${prEvent.action || ''}' ignored.` },
        { status: 200 }
      );
    }
    const pr = prEvent.pull_request;
    const owner = prEvent.repository?.owner?.login;
    const repo = prEvent.repository?.name;
    if (!pr || pr.draft || !owner || !repo || !pr.number || !pr.head?.sha) {
      return Response.json(
        { ignored: true, reason: 'Draft PR or incomplete payload.' },
        { status: 200 }
      );
    }

    const result = await enqueuePrWorkflow(env, {
      owner,
      repo,
      pullNumber: pr.number,
      headSha: pr.head.sha,
      authorLogin: pr.user?.login || 'unknown',
      ...(typeof pr.user?.id === 'number' ? { authorId: pr.user.id } : {}),
      ...(pr.user?.type ? { authorType: pr.user.type } : {}),
      title: pr.title || '',
      body: pr.body || '',
      deliveryId,
    });
    return Response.json(result.body, { status: result.status });
  }

  if (eventType === 'check_suite' || eventType === 'check_run') {
    const parsed = CheckWebhookPayloadSchema.safeParse(payload);
    if (!parsed.success) {
      return Response.json({ error: `Invalid ${eventType} webhook payload.` }, { status: 400 });
    }
    const checkEvent = parsed.data;
    const node = eventType === 'check_suite' ? checkEvent.check_suite : checkEvent.check_run;
    if (
      checkEvent.action !== 'completed' ||
      !node?.conclusion ||
      !ALLOWED_CHECK_CONCLUSIONS.has(node.conclusion)
    ) {
      return Response.json(
        { ignored: true, reason: 'Check not completed with passing conclusion.' },
        { status: 200 }
      );
    }

    const owner = checkEvent.repository?.owner?.login;
    const repo = checkEvent.repository?.name;
    const headSha = node.head_sha;
    const pullNumbers = (node.pull_requests || [])
      .map((p) => p.number)
      .filter((n): n is number => typeof n === 'number' && n > 0);

    const triggeredInstances: Array<{ pullNumber: number; instanceId: string; status: number }> =
      [];
    if (owner && repo && headSha && pullNumbers.length > 0) {
      for (const pullNumber of pullNumbers) {
        const res = await enqueuePrWorkflow(env, {
          owner,
          repo,
          pullNumber,
          headSha,
          authorLogin: '',
          title: '',
          body: '',
          deliveryId: `${eventType}_${deliveryId}`,
        });
        triggeredInstances.push({
          pullNumber,
          instanceId: String(res.body.instanceId || ''),
          status: res.status,
        });
      }
    }

    return Response.json(
      {
        accepted: true,
        event: eventType,
        deliveryId,
        headSha,
        pullRequests: pullNumbers,
        triggeredInstances,
      },
      { status: 202 }
    );
  }

  if (eventType === 'installation' || eventType === 'installation_repositories') {
    const parsed = InstallationWebhookPayloadSchema.safeParse(payload);
    if (!parsed.success) {
      return Response.json({ error: `Invalid ${eventType} webhook payload.` }, { status: 400 });
    }
    const instEvent = parsed.data;
    const appSlug = instEvent.installation?.app_slug || 'unknown';
    const action = instEvent.action || 'updated';
    if (env.NOTIFICATIONS?.dispatchAlert) {
      await env.NOTIFICATIONS.dispatchAlert({
        channel: 'identity',
        severity: 'warning',
        title: `GitHub App ${appSlug} (${action})`,
        summary: `Installation ID ${instEvent.installation?.id || 'n/a'} triggered '${eventType}.${action}'.`,
        source: 'identity-portal-webhook',
        actionUrl: `https://github.com/organizations/${GITHUB_ORG_SLUG}/settings/installations`,
        sendDiscord: true,
        sendEmail: false,
      });
    }
    return Response.json({ accepted: true, event: eventType, deliveryId }, { status: 202 });
  }

  return Response.json({ ignored: true, event: eventType, deliveryId }, { status: 200 });
}

import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { AppDriftPointerAlert, PortalEnv } from "../types";
import { runScheduledDriftAudit } from "./scheduled-drift";

describe("scheduled-drift: daily audit, webhook auto-reconcile, and zero-leakage RPC dispatch", () => {
  it("reconciles drifted webhook_url via PATCH /app/hook/config and dispatches zero-leakage pointer for manual diffs", async () => {
    const dispatchedAlerts: AppDriftPointerAlert[] = [];
    const patchCalls: Array<{ url: string; body: string }> = [];

    const env: PortalEnv = {
      ASSETS: {} as Fetcher,
      PR_GATE_WORKFLOW: {} as Workflow<never>,
      GUARDIAN_APP_ID: "12345",
      GUARDIAN_APP_PRIVATE_KEY_BASE64: "ZmFrZS1rZXk=",
      NOTIFICATIONS: {
        dispatchAppChange: async (alert) => {
          dispatchedAlerts.push(alert);
          return { ok: true };
        },
      },
    };

    const fetcher = (async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      const method = init?.method ?? "GET";

      if (url === "https://api.github.com/app" && method === "GET") {
        return Response.json({
          id: 12345,
          slug: "tupynambalucas-dev-org-guardian",
          name: "OLD-WRONG-NAME",
          description: "Outdated description",
          external_url: "https://identity-portal.tupynambalucas.dev",
          permissions: { pull_requests: "write" },
          events: ["pull_request"],
        });
      }

      if (
        url === "https://api.github.com/app/hook/config" &&
        method === "GET"
      ) {
        return Response.json({
          url: "https://old-webhook.example.com/webhooks/github",
          content_type: "json",
          insecure_ssl: "0",
        });
      }

      if (
        url === "https://api.github.com/app/hook/config" &&
        method === "PATCH"
      ) {
        patchCalls.push({ url, body: String(init?.body ?? "") });
        return Response.json({ ok: true });
      }

      // Public probes for other tiers return 404 (unprovisioned)
      return new Response("Not Found", { status: 404 });
    }) as typeof fetch;

    const summary = await runScheduledDriftAudit(env, {
      fetcher,
      jwtSigner: async () => "mock-jwt-token",
    });

    assert.equal(summary.webhooksReconciled.includes("org-guardian"), true);
    assert.equal(patchCalls.length, 1);
    assert.equal(summary.alertsDispatched.includes("org-guardian"), true);
    assert.equal(dispatchedAlerts.length, 1);

    const alert = dispatchedAlerts[0];
    assert.equal(alert.provider, "github");
    assert.equal(alert.appSlug, "org-guardian");
    assert.equal(alert.trigger, "scheduled-drift");
    assert.equal(
      alert.portalDriftUrl,
      "https://identity-portal.tupynambalucas.dev/apps/org-guardian/drift",
    );
    assert.ok(alert.driftCount >= 1);
    // Zero-leakage invariant: alert object must not contain raw diffs or permissions
    assert.equal("diffs" in alert, false);
    assert.equal("permissions" in alert, false);
  });

  it("auto-reconciles Discord editable fields via PATCH /applications/@me and alerts critical on bot_public drift", async () => {
    const dispatchedAlerts: AppDriftPointerAlert[] = [];
    const discordPatches: Array<Record<string, unknown>> = [];

    const env: PortalEnv = {
      ASSETS: {} as Fetcher,
      PR_GATE_WORKFLOW: {} as Workflow<never>,
      DISCORD_BOT_TOKEN: "mock-discord-token",
      NOTIFICATIONS: {
        dispatchAppChange: async (alert) => {
          dispatchedAlerts.push(alert);
          return { ok: true };
        },
      },
    };

    const fetcher = (async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      const method = init?.method ?? "GET";

      if (
        url === "https://discord.com/api/v10/applications/@me" &&
        method === "GET"
      ) {
        return Response.json({
          id: "777666555444333222",
          name: "tupynambalucas-org-comms",
          description: "Outdated Discord description",
          terms_of_service_url:
            "https://identity-portal.tupynambalucas.dev/terms",
          privacy_policy_url:
            "https://identity-portal.tupynambalucas.dev/privacy",
          bot_public: true,
          team: { id: "1582260665576587364", name: "tupynambalucas.dev" },
          tags: ["ops"],
          install_params: {
            scopes: ["bot"],
            permissions: "536890384",
          },
        });
      }

      if (
        url === "https://discord.com/api/v10/applications/@me" &&
        method === "PATCH"
      ) {
        discordPatches.push(
          JSON.parse(String(init?.body ?? "{}")) as Record<string, unknown>,
        );
        return Response.json({ id: "777666555444333222" });
      }

      return new Response("Not Found", { status: 404 });
    }) as typeof fetch;

    const summary = await runScheduledDriftAudit(env, { fetcher });

    assert.equal(summary.discordAppsReconciled.includes("org-comms"), true);
    assert.equal(discordPatches.length, 1);
    assert.equal("description" in discordPatches[0], true);
    assert.equal("install_params" in discordPatches[0], true);
    assert.equal("tags" in discordPatches[0], true);

    assert.equal(summary.alertsDispatched.includes("org-comms"), true);
    const discordAlert = dispatchedAlerts.find(
      (a) => a.appSlug === "org-comms",
    );
    assert.ok(discordAlert);
    assert.equal(discordAlert.provider, "discord");
    assert.equal(discordAlert.severity, "critical");
    assert.equal(discordAlert.driftCount, 1);
    assert.equal(
      discordAlert.portalDriftUrl,
      "https://identity-portal.tupynambalucas.dev/apps/org-comms/drift",
    );
  });
});

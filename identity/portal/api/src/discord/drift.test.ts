import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { DISCORD_APP_TIERS } from "@tupynambalucas-dev/identity-portal-core";
import type { PortalEnv } from "../types";
import {
  buildDiscordPatchPayload,
  computeDiscordAppDriftDiffs,
  evaluateDiscordTierDrift,
  reconcileDiscordApplication,
} from "./drift";

describe("Discord Application Drift Detection & GitOps Auto-Reconcile", () => {
  const orgCommsTier = DISCORD_APP_TIERS.find((t) => t.slug === "org-comms");

  it("auto-discovers all 3 modular Discord tiers (org-comms, org-community, org-ops)", () => {
    assert.ok(orgCommsTier, "org-comms tier must exist in registry");
    assert.equal(orgCommsTier.name, "tupynambalucas-org-comms");
    assert.ok(orgCommsTier.name.length >= 2 && orgCommsTier.name.length <= 32);
    assert.equal(orgCommsTier.permissionsBitfield, "19099617980159");
    assert.equal(orgCommsTier.publicBot, false);

    const orgCommunityTier = DISCORD_APP_TIERS.find(
      (t) => t.slug === "org-community",
    );
    assert.ok(orgCommunityTier, "org-community tier must exist in registry");
    assert.equal(orgCommunityTier.applicationId, "1581000101382459445");
    assert.equal(orgCommunityTier.teamId, "1582260665576587364");
    assert.equal(orgCommunityTier.permissionsBitfield, "19028852730944");
    assert.equal(orgCommunityTier.hostingMode, "gateway");

    const orgOpsTier = DISCORD_APP_TIERS.find((t) => t.slug === "org-ops");
    assert.ok(orgOpsTier, "org-ops tier must exist in registry");
    assert.equal(orgOpsTier.applicationId, "1581000517096570933");
    assert.equal(orgOpsTier.teamId, "1582260665576587364");
    assert.equal(
      orgOpsTier.interactionsEndpointUrl,
      "https://discord.tupynambalucas.dev/api/interactions/org-ops",
    );
    assert.equal(orgOpsTier.permissionsBitfield, "2147568640");
    assert.equal(orgOpsTier.hostingMode, "http-interactions");
  });

  it("detects missing GUILD_MEMBERS intent on gateway bots and missing team ownership", () => {
    const orgCommunityTier = DISCORD_APP_TIERS.find(
      (t) => t.slug === "org-community",
    );
    assert.ok(orgCommunityTier);
    const diffs = computeDiscordAppDriftDiffs(orgCommunityTier, {
      id: "1581000101382459445",
      name: orgCommunityTier.name,
      description: orgCommunityTier.description,
      terms_of_service_url: orgCommunityTier.termsOfServiceUrl,
      privacy_policy_url: orgCommunityTier.privacyPolicyUrl,
      bot_public: false,
      tags: orgCommunityTier.tags,
      flags: 0,
      team: null,
    });
    const fields = new Set(diffs.map((d) => d.field));
    assert.equal(fields.has("guild_members_intent"), true);
    assert.equal(fields.has("team_owner"), true);

    const syncedDiffs = computeDiscordAppDriftDiffs(orgCommunityTier, {
      id: "1581000101382459445",
      name: orgCommunityTier.name,
      description: orgCommunityTier.description,
      terms_of_service_url: orgCommunityTier.termsOfServiceUrl,
      privacy_policy_url: orgCommunityTier.privacyPolicyUrl,
      bot_public: false,
      tags: orgCommunityTier.tags,
      flags: 1 << 15,
      team: { id: "1582260665576587364", name: "tupynambalucas.dev" },
    });
    assert.equal(syncedDiffs.length, 0);
  });

  it("separates auto-reconcilable fields from Developer-Portal-only manual fields", () => {
    assert.ok(orgCommsTier);
    const diffs = computeDiscordAppDriftDiffs(orgCommsTier, {
      id: "123456789012345678",
      name: "legacy-bot-name",
      description: "Outdated description",
      terms_of_service_url: "https://old.example.com/terms",
      privacy_policy_url: orgCommsTier.privacyPolicyUrl,
      bot_public: true,
      tags: ["old-tag"],
      install_params: {
        scopes: ["bot"],
        permissions: "536890384",
      },
    });

    const byField = new Map(diffs.map((d) => [d.field, d]));
    assert.equal(byField.get("description")?.autoReconcilable, true);
    assert.equal(byField.get("install_params")?.autoReconcilable, true);
    assert.equal(byField.get("tags")?.autoReconcilable, true);
    assert.equal(byField.get("name")?.autoReconcilable, false);
    assert.equal(byField.get("terms_of_service_url")?.autoReconcilable, false);
    assert.equal(byField.get("bot_public")?.autoReconcilable, false);
    assert.equal(byField.has("privacy_policy_url"), false);

    const patchBody = buildDiscordPatchPayload(orgCommsTier, diffs);
    assert.equal(patchBody.description, orgCommsTier.description);
    assert.equal(patchBody.install_params, null);
    assert.equal(patchBody.custom_install_url, null);
    assert.deepEqual(patchBody.integration_types_config, {
      "0": {},
    });
    assert.deepEqual(patchBody.tags, orgCommsTier.tags);
    assert.equal("name" in patchBody, false);
    assert.equal("terms_of_service_url" in patchBody, false);
    assert.equal("bot_public" in patchBody, false);
  });

  it("patches auto-reconcilable fields via PATCH /applications/@me and evaluates live state", async () => {
    assert.ok(orgCommsTier);
    const patchCalls: Array<{ url: string; body: Record<string, unknown> }> =
      [];

    const fetcher = (async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      const method = init?.method ?? "GET";

      if (
        url === "https://discord.com/api/v10/applications/@me" &&
        method === "GET"
      ) {
        return Response.json({
          id: "999888777666555444",
          name: orgCommsTier.name,
          description: "Stale description",
          terms_of_service_url: orgCommsTier.termsOfServiceUrl,
          privacy_policy_url: orgCommsTier.privacyPolicyUrl,
          bot_public: false,
          tags: orgCommsTier.tags,
          install_params: null,
          team: { id: "1582260665576587364", name: "tupynambalucas.dev" },
        });
      }

      if (
        url === "https://discord.com/api/v10/applications/@me" &&
        method === "PATCH"
      ) {
        patchCalls.push({
          url,
          body: JSON.parse(String(init?.body ?? "{}")) as Record<
            string,
            unknown
          >,
        });
        return Response.json({ id: "999888777666555444" }, { status: 200 });
      }

      return new Response("Not Found", { status: 404 });
    }) as typeof fetch;

    const env: PortalEnv = {
      ASSETS: {} as Fetcher,
      PR_GATE_WORKFLOW: {} as Workflow<never>,
      DISCORD_BOT_TOKEN: "mock-discord-bot-token",
    };

    const evaluation = await evaluateDiscordTierDrift(
      orgCommsTier,
      env,
      "2026-12-11T12:00:00.000Z",
      { fetcher },
    );
    assert.equal(evaluation.liveStatus.state, "drifted");
    assert.equal(evaluation.liveStatus.appId, "999888777666555444");
    assert.equal(evaluation.driftReport.diffs.length, 1);
    assert.equal(evaluation.driftReport.diffs[0].field, "description");

    const reconcile = await reconcileDiscordApplication(
      orgCommsTier,
      evaluation.driftReport.diffs,
      "mock-discord-bot-token",
      fetcher,
    );
    assert.equal(reconcile.ok, true);
    assert.deepEqual(reconcile.reconciledFields, ["description"]);
    assert.equal(patchCalls.length, 1);
    assert.equal(patchCalls[0].body.description, orgCommsTier.description);
  });

  it("gracefully returns unprovisioned when DISCORD_BOT_TOKEN is not yet configured", async () => {
    assert.ok(orgCommsTier);
    const env: PortalEnv = {
      ASSETS: {} as Fetcher,
      PR_GATE_WORKFLOW: {} as Workflow<never>,
    };
    const evaluation = await evaluateDiscordTierDrift(
      orgCommsTier,
      env,
      "2026-12-11T12:00:00.000Z",
    );
    assert.equal(evaluation.liveStatus.state, "unprovisioned");
    assert.equal(evaluation.liveStatus.provisioned, false);
    assert.equal(evaluation.driftReport.diffs.length, 0);
  });
});

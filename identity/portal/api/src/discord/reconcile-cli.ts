import { DISCORD_APP_TIERS } from "@tupynambalucas-dev/identity-portal-core";
import {
  DISCORD_API_BASE,
  computeDiscordAppDriftDiffs,
  reconcileDiscordApplication,
  type LiveDiscordApplicationPayload,
} from "./drift";

const DISCORD_USER_AGENT =
  "DiscordBot (https://identity-portal.tupynambalucas.dev, 1.0)";

interface CliAppSummary {
  slug: string;
  status: "skipped" | "synced" | "reconciled" | "drifted-manual" | "error";
  reconciledFields: string[];
  manualDriftFields: string[];
}

async function main(): Promise<void> {
  const summaries: CliAppSummary[] = [];
  let hasError = false;

  for (const tier of DISCORD_APP_TIERS) {
    const envKey = `${tier.secretPrefix}_DISCORD_BOT_TOKEN`;
    const botToken =
      process.env[envKey]?.trim() ||
      (tier.slug === "org-communications"
        ? process.env.DISCORD_BOT_TOKEN?.trim()
        : undefined);

    if (!botToken) {
      console.log(
        `[discord-reconcile] Skipping '${tier.slug}': no ${envKey} or DISCORD_BOT_TOKEN configured.`,
      );
      summaries.push({
        slug: tier.slug,
        status: "skipped",
        reconciledFields: [],
        manualDriftFields: [],
      });
      continue;
    }

    const res = await fetch(`${DISCORD_API_BASE}/applications/@me`, {
      method: "GET",
      headers: {
        Authorization: `Bot ${botToken}`,
        Accept: "application/json",
        "User-Agent": DISCORD_USER_AGENT,
      },
    });

    if (!res.ok) {
      console.error(
        `[discord-reconcile] Failed to inspect '${tier.slug}' via GET /applications/@me (HTTP ${res.status}).`,
      );
      hasError = true;
      summaries.push({
        slug: tier.slug,
        status: "error",
        reconciledFields: [],
        manualDriftFields: [],
      });
      continue;
    }

    const liveApp = (await res.json()) as LiveDiscordApplicationPayload;
    const diffs = computeDiscordAppDriftDiffs(tier, liveApp);

    if (diffs.length === 0) {
      console.log(
        `[discord-reconcile] '${tier.slug}' is already 100% synced with Git SSOT.`,
      );
      summaries.push({
        slug: tier.slug,
        status: "synced",
        reconciledFields: [],
        manualDriftFields: [],
      });
      continue;
    }

    const autoDiffs = diffs.filter((d) => d.autoReconcilable);
    let reconciledFields: string[] = [];

    if (autoDiffs.length > 0) {
      const patchRes = await reconcileDiscordApplication(
        tier,
        autoDiffs,
        botToken,
      );
      if (!patchRes.ok) {
        console.error(
          `[discord-reconcile] PATCH /applications/@me failed for '${tier.slug}' (HTTP ${patchRes.status ?? "unknown"}).`,
        );
        hasError = true;
      } else {
        reconciledFields = patchRes.reconciledFields;
        console.log(
          `[discord-reconcile] Auto-reconciled '${tier.slug}' fields via PATCH /applications/@me: ${reconciledFields.join(", ")}`,
        );
      }
    }

    const manualDriftFields = diffs
      .filter((d) => !d.autoReconcilable)
      .map((d) => d.field);

    if (manualDriftFields.length > 0) {
      console.log(
        `[discord-reconcile] '${tier.slug}' still has UI-only manual drift fields (Developer Portal): ${manualDriftFields.join(", ")}`,
      );
    }

    summaries.push({
      slug: tier.slug,
      status: manualDriftFields.length > 0 ? "drifted-manual" : "reconciled",
      reconciledFields,
      manualDriftFields,
    });
  }

  console.log(`[discord-reconcile] Summary: ${JSON.stringify(summaries)}`);

  if (hasError) {
    process.exit(1);
  }
}

void main();

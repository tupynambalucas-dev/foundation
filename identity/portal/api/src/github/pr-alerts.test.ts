import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { buildPrGateAlerts } from "./pr-alerts";

const baseParams = {
  owner: "tupynambalucas-dev",
  repo: "foundation",
  pullNumber: 55,
  headSha: "abcdef1234567890",
  authorLogin: "tupynambalucas",
  title: "feat(identity): wire PR status alerts",
};

const allPassingGates = {
  ci: { passed: true, reason: "All 9 check run(s) completed successfully." },
  signatures: {
    passed: true,
    reason: "All 1 commit(s) cryptographically verified.",
  },
  rbac: { passed: true, reason: "Authorized author: tupynambalucas" },
  security: { passed: true, reason: "Secret scanning clean." },
  semantic: { passed: true, reason: "Conventional Commits satisfied." },
  botConfinement: { passed: true, reason: "Human author." },
};

describe("PR Gate Evaluator Discord Alerts (#pull-requests & #security-gates)", () => {
  it("emits a single ready-to-merge success alert to #pull-requests when newly approved", () => {
    const alerts = buildPrGateAlerts(baseParams, {
      approved: true,
      alreadyApproved: false,
      headSha: baseParams.headSha,
      gates: allPassingGates,
    });

    assert.equal(alerts.length, 1);
    assert.equal(alerts[0].channel, "prs");
    assert.equal(alerts[0].severity, "success");
    assert.match(alerts[0].title, /Ready to Merge/);
    assert.equal(
      alerts[0].actionUrl,
      "https://github.com/tupynambalucas-dev/foundation/pull/55",
    );
  });

  it("emits zero alerts when already approved on the same head SHA (idempotency)", () => {
    const alerts = buildPrGateAlerts(baseParams, {
      approved: true,
      alreadyApproved: true,
      headSha: baseParams.headSha,
      gates: allPassingGates,
    });
    assert.equal(alerts.length, 0);
  });

  it("emits a warning alert to #pull-requests when CI or semantic gates are pending/failing", () => {
    const alerts = buildPrGateAlerts(baseParams, {
      approved: false,
      alreadyApproved: false,
      headSha: baseParams.headSha,
      gates: {
        ...allPassingGates,
        ci: { passed: false, reason: "Failed check(s): lint=failure" },
      },
    });

    assert.equal(alerts.length, 1);
    assert.equal(alerts[0].channel, "prs");
    assert.equal(alerts[0].severity, "warning");
    assert.match(alerts[0].summary, /Gate 1 \(CI Checks\)/);
  });

  it("cross-posts critical alerts to both #pull-requests and #security-gates on security/signature failure", () => {
    const alerts = buildPrGateAlerts(baseParams, {
      approved: false,
      alreadyApproved: false,
      headSha: baseParams.headSha,
      gates: {
        ...allPassingGates,
        security: {
          passed: false,
          reason: "1 open Secret Scanning alert(s) detected.",
        },
      },
    });

    assert.equal(alerts.length, 2);
    assert.equal(alerts[0].channel, "prs");
    assert.equal(alerts[0].severity, "critical");
    assert.equal(alerts[1].channel, "security");
    assert.equal(alerts[1].severity, "critical");
    assert.equal(alerts[1].sendEmail, true);
  });
});

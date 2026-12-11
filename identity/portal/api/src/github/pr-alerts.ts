import type {
  PlatformAlertDispatchPayload,
  PrGateEvaluationResult,
  PrGateParams,
} from "../types";

/**
 * Pure builder translating a 7-Gate PR evaluation into structured Discord/Email alerts
 * for #pull-requests (ready to merge vs. pending fixes) and #security-gates (security blocks).
 */
export function buildPrGateAlerts(
  params: Pick<
    PrGateParams,
    "owner" | "repo" | "pullNumber" | "headSha" | "authorLogin" | "title"
  >,
  result: PrGateEvaluationResult,
): PlatformAlertDispatchPayload[] {
  const repoFull = `${params.owner}/${params.repo}`;
  const prUrl = `https://github.com/${encodeURIComponent(params.owner)}/${encodeURIComponent(params.repo)}/pull/${params.pullNumber}`;
  const shortSha = params.headSha.slice(0, 7);

  if (result.approved) {
    if (result.alreadyApproved) {
      return [];
    }
    return [
      {
        channel: "prs",
        severity: "success",
        title: `PR #${params.pullNumber} Ready to Merge — ${repoFull}`,
        summary: `**${params.title}** passed CI checks and all 7 Guardian Quality Gates and is approved and ready to merge.`,
        source: "tupynambalucas-org-guardian",
        details: {
          Repository: repoFull,
          PR: `#${params.pullNumber}`,
          Author: params.authorLogin,
          Commit: shortSha,
          "CI Checks": result.gates.ci.reason,
          Status: "APPROVED — Ready to Merge",
        },
        actionUrl: prUrl,
        sendDiscord: true,
        sendEmail: false,
      },
    ];
  }

  const gateChecks: Array<{
    label: string;
    security: boolean;
    passed: boolean;
    reason: string;
  }> = [
    { label: "Gate 1 (CI Checks)", security: false, ...result.gates.ci },
    {
      label: "Gate 2 (SSH Signatures)",
      security: true,
      ...result.gates.signatures,
    },
    {
      label: "Gate 3 (RBAC Authorization)",
      security: true,
      ...result.gates.rbac,
    },
    {
      label: "Gate 4 (Security Alerts)",
      security: true,
      ...result.gates.security,
    },
    {
      label: "Gate 5 (Conventional Commits & Zero-Emoji)",
      security: false,
      ...result.gates.semantic,
    },
    {
      label: "Gate 7 (Bot File Confinement)",
      security: true,
      ...result.gates.botConfinement,
    },
  ];

  const failing = gateChecks.filter((g) => !g.passed);
  const securityFailures = failing.filter((g) => g.security);
  const isSecurityBlocked = securityFailures.length > 0;

  const failingSummary = failing
    .map((g) => `- **${g.label}**: ${g.reason}`)
    .join("\n");

  const alerts: PlatformAlertDispatchPayload[] = [
    {
      channel: "prs",
      severity: isSecurityBlocked ? "critical" : "warning",
      title: `PR #${params.pullNumber} Pending Action — ${repoFull}`,
      summary: `**${params.title}** has ${failing.length} pending/failing quality gate(s) before merge:\n${failingSummary}`,
      source: "tupynambalucas-org-guardian",
      details: {
        Repository: repoFull,
        PR: `#${params.pullNumber}`,
        Author: params.authorLogin,
        Commit: shortSha,
        "Pending Gates": String(failing.length),
        Status: "Blocked — Action Required",
      },
      actionUrl: prUrl,
      sendDiscord: true,
      sendEmail: false,
    },
  ];

  if (isSecurityBlocked) {
    const secLines = securityFailures
      .map((g) => `- **${g.label}**: ${g.reason}`)
      .join("\n");
    alerts.push({
      channel: "security",
      severity: "critical",
      title: `Security Gate Blocked PR #${params.pullNumber} — ${repoFull}`,
      summary: `Security gate check blocked **${params.title}** by \`${params.authorLogin}\`:\n${secLines}`,
      source: "tupynambalucas-org-guardian",
      details: {
        Repository: repoFull,
        PR: `#${params.pullNumber}`,
        Author: params.authorLogin,
        Commit: shortSha,
      },
      actionUrl: prUrl,
      sendDiscord: true,
      sendEmail: true,
    });
  }

  return alerts;
}

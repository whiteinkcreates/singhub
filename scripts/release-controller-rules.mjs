export const isSha = value => typeof value === "string" && /^[0-9a-f]{40}$/.test(value);

export function checkApproval(pr, number, approvedHead, repository) {
  if (!/^\d+$/.test(String(number)) || !isSha(approvedHead)) throw Error("Specify a PR number and exact approved head SHA.");
  if (pr.number !== Number(number) || pr.state !== "open" || pr.draft || pr.base?.ref !== "main" ||
      pr.head?.repo?.full_name !== repository || pr.head?.sha !== approvedHead || pr.mergeable !== true) {
    throw Error("Approved PR is no longer an open, mergeable, same-repository main candidate at the approved SHA.");
  }
}

export function latestRun(runs, sha, events) {
  return runs.filter(run => run.head_sha === sha && events.includes(run.event))
    .sort((a,b) => Date.parse(b.created_at) - Date.parse(a.created_at) || b.id-a.id)[0];
}
export function runState(run) {
  if (!run || run.status !== "completed") return "pending";
  return run.conclusion === "success" ? "passed" : "blocked";
}

export function checkLiveVersion(version, sha) {
  return isSha(sha) && version?.commit === sha && version?.environment === "production";
}

export function requiresAudit(paths) {
  return paths.some(p => /^(public\/data\/|scripts\/|config\/|\.github\/workflows\/(data-integrity-audit|sync-public-data)\.yml$)/.test(p));
}
export function requiresDryRun(paths) {
  return paths.some(p => /^(\.github\/workflows\/sync-public-data\.yml|package\.json|config\/(data-sources|approved-live-only-removals|public-data-thresholds|location-taxonomy)\.json|scripts\/(check-public-data|canonical-recency|check-canonical-sync-needed|google-sheets-api|sync-public-data|sync-public-data-with-taxonomy|venue-schedule-summary)\.mjs)$/.test(p));
}

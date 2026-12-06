# SingHUB release completion controller

**Entry point:** GitHub Actions → Release Controller. No second database, new SaaS, or local agent needs to stay awake.

- Every main push starts read-only release verification. The run remains incomplete until main validation, any relevant canonical audit, and the exact deployed commit at singhub.app pass.
- For a reviewed same-repository code PR, use Run workflow on main, mode release, PR number, and the exact approved head SHA. This is explicit release authorization, not an approval of later edits. The controller checks the candidate includes current main, checks PR validation and relevant dry run, verifies Vercel preview, merges the exact approved head, dispatches main validation/audit, then checks the live version and safe routes.
- The downloadable release-receipt.json is machine-readable evidence. A failed or timed-out run is blocked, not completed. Verify mode can recheck current main without merging.
- A competing main update invalidates the current proof rather than silently certifying an obsolete version. Existing branch protection and permissions still apply. GitHub's merge API pins the PR head; enforce strict up-to-date branch rules if absolute base-race protection is needed.
- This first version checks release infrastructure and read-only routes only. It does not yet prove end-to-end sign-in, support mail, or every feature. Add workflow-specific acceptance tests before calling those features verified.
- If a workflow-token merge does not trigger Vercel, live verification fails rather than reporting success.
- StarNet/Maestro can consume the receipt and run link. It must not manufacture a successful result or hold a general production-write credential. Its GitHub access and dispatch capability must be tested separately before automation is armed.

Data publishing remains on the existing canonical-sync workflow. Do not migrate the canonical database or add Windmill as part of this change.

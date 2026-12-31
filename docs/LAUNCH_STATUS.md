# SingHUB launch status

## December 29 founding venue onboarding reconciliation

Six persisted Enhanced records and six confirmed Partner badges verified in Supabase and on the six production profile pages. Newly enabled The Regal and confirmed Full Circle and Junkyard without changing billing. The Regal's official website supplied hours, phone, specials, NYE information and a real venue hero; Jan 1 karaoke listing conflicts with a canonical cancellation and requires owner confirmation. The six official website/Instagram fields and Regal phone were reconciled in Venues_Canonical and read back. Canonical sync run #446 succeeded, main 00fc49c23f8350c0b84849be8f989b154552c5fd contains corrected source URLs; public URL verification is separate. Junkyard's actual owner-supplied DSC04204.jpg was converted to WebP and metadata stripped. Production gallery rendered the commit-pinned image URL at 1200 px; profile row has six gallery photos plus hero. After this asset PR is released, switch that gallery URL to /images/venues/junkyard/owners-best-of-north-county-2026.webp and verify the deployed image. Rich's January 7/14/21 confirmed dates are persisted in the venue calendar; canonical dated karaoke rows cannot publish without known karaoke start, so do not invent the time from nightclub doors. The other outstanding owner requirements include current photos, programming, and holiday exceptions. No commercial or unrelated code changes.

## December 28 animated founding record (draft #663)

Reworked the existing founding venue recognition page with a vinyl platter: exact canonical center artwork and six transparency-checked sourced marks, real neighborhoods, profile links, rotation with an upright venue at each stop, accessible stationary roster and pause/reduced-motion support. Name/location slugs match canonical data. No schedule, membership, partner tier or billing changes. Logo variant/permission review, exact-head checks and release approval pending.

## December 28 Steve mobile profile polish (proposed)

Keep the existing direct-only /hosts/steve-conwai link and shared KJ profile. Artist profiles without approved hero imagery now use a compact editorial header instead of the default booth image and empty schedule gap, omit a missing-photo initials placeholder, show the complete introductory sentence and prioritize Beyond the Mic tracks above venue information. Approved portrait/hero assets and other host templates remain unchanged. Use Corey’s requested wording, “running the mic 5 nights a week.” Venue schedule already contains six individual Tuesday–Sunday entries; Steve’s five specific shifts require the missing day-off distinction, so no host assignment is invented. No directory or booking changes. Exact-head build, mobile/desktop review and release-controller verification pending.

Junkyard: owner-supplied December 28 programming draft used to update persisted enhanced profile (story, specials, weekly non-karaoke programming and NYE/New Year’s Day events; 20 specials, 9 weekly programs, 3 dated events read back). Existing media, badge status and singer signup preserved. Tentative menu launch, playoff specials and January 25 override not promoted. Canonical Events_Canonical rows 228 and 253 updated to 8 PM to close rather than fixed midnight with source notes; canonical publication remains separate.

## December 28 Steve Conwai profile review

Use /hosts/steve-conwai, the shared host template and Beyond the Mic. Direct link only until approval. No sitemap entry or active directory record for the review. Source is the artist's voice note, Gaslamplighter's existing venue hours, the Real Friends lineup and Apple Music 1689509073. No individual schedule assigned. After approval add a single active canonical KJ record under this same slug with confirmed shifts and approved media. The existing host route prefers that record and retains the original music section. Retire the temporary review fallback on activation or withdrawal. No artist directory.

## December 28 navigation and account reconciliation

Production 6c052c7 included SingLIST and the tracked Singer Tools disclosure but still used six destinations and one account stack. This follow-up removes the duplicate account chrome and restores the shared five-item bar. My SingHUB always opens the account, including for guests. The header keeps sign-in. Plans, Favorites, Songs and Backstage preserve section fragments, device lists and performance entry. Check the mobile and desktop account workflow before release. No authentication or storage policy changes.

## December 28 Singer Tools interest (draft #664)

The existing #premium anchor now leads to a collapsed preview. GA4 singer_tools_open fires on expansion only. Use Event count for opens and Total users for estimated distinct visitors. The account_state parameter distinguishes guest and member when configured as a GA4 event dimension. No signup, contact capture or named interest list. Production host filters remain in place. Local mock tests cover toggle state, blocked storage, preview exclusion and event parameters. Both isolated host loaders now load the real profile link parser. All 16 focused tests passed. Preview sign-in still needs a real return-path check. No auth settings changed.

## December 28 profile and My SingHUB handoff (draft #664)

Continue on revamp/2027-foundation. Preserve metro filters, venue IDs, intake and sign-in. The discussed Plans/Favorites/Songs/Backstage layout was absent at 03fdabc. Reuse SingList in Songs if that layout returns. GuestSongs and Recent Setlist are performance history. SingList holds songs to try and external performance bookmarks in separate browser storage per account/guest. No cloud sync, uploads, public singer sharing, profile claims or verified performance credit. Plan explicit transfer before adding account sync. Venue video support is deferred.

Beyond the Mic sits below the schedule on individual host pages. Keep existing karaoke booking and claim actions. Only after host approval and editorial review, set optional host source fields beyond_the_mic_approved to yes and beyond_the_mic_json to an array like [{"role":"DJ","description":"Upcoming sets","action":"View dates","href":"https://example.org/shows"}]. Up to three public cards. Keep unapproved details out of the public source. Clear both fields on withdrawal. No source changes made. Verify source sync and approval before publishing any cards. Do not infer availability for hire from a role or a social link.

Focused lint and profile-links tests passed locally. Full CI and mobile integration QA still required. Check reload, storage denial, guest/account switching, removal, existing schedule/gallery layout and a profile without cards.

## December 25 national venue identity foundation

The existing private source workbook now holds the initial permanent venue reference registry: 157 physical identities across 36 cities, including existing out-of-market inventory, with one duplicate legacy alias. Legacy keys and public schedules are unchanged; a nonphysical event producer remains outside the venue numbering scheme. Both sheets were read back and their labels matched. Registry validation and read-only next-ID planning are prepared on draft PR #664; no production routing, deployment or automated registry-write path is included. See [venue ID registry](venue-id-registry.md).

## December 21 Central Oregon holiday verification

Scoped public Oregon allowlist update: JC's venue-branded Instagram flyer supplied by Corey confirms Dec 21 karaoke at 8 PM and explicit Dec 24/25 closures; karaoke is a dated announcement, host/end time unknown. Lorin Atzen directly confirmed Capitol Dec 22–23 by email; organizer calendar supplies 8 PM–midnight, end time not separately restated. Occasional Thursdays are not Christmas Eve confirmation. SCOUT evidence recorded; no private email or contact details published. Commonwealth remains unverified. Browser assertions updated for current venue/holiday inventory and new notices. Exact-head CI, merge and deployed phone/desktop checks remain separate gates.

## December 18 Oregon hero artwork

Corey approved the logo-free snowy alley karaoke microphone handoff as the main `/oregon` hero. The original Santa flyover moves to the Christmas-week section (`/oregon#christmas`), including its archive; the existing scroll-over behavior, header wordmark, admin hero overrides and all venue data remain unchanged. The approved portrait asset is delivered as WebP, with a top-focused desktop composition. Source change prepared: exact-head CI, merge and deployed mobile/desktop visual verification are separate pending gates.

## December 17 Central Oregon trip rollout

Map PR #643 previously merged and production verified (14 address-reviewed pins; holiday dates separated from regular schedule). Today's proposed rollout adds compact private feedback intake, shareable dated notices/Story PNG, Oregon-only analytics events and campaign attribution, direct confirmation date labels, and evergreen metadata after Dec 26. No schedule or San Diego canonical edits. Exact-head CI, production verification and GA4 real-event visibility remain separate evidence gates. SCOUT run 4ef0aa16-49cf-4e20-bde6-74267bbc5ced logged new source-backed Dogwood Dec 25 closure pending review, not public.

## December 16 Central Oregon beta

#644 merged and visually verified on production desktop. Follow-up proposes full-viewport sticky hero, portrait mobile art direction and rising content sheet; changes remain route-scoped and require exact-head CI and production checks.

Seasonal artwork selected: Santa karaoke flyover for `/oregon`. Proposed code uses the supplied WebP during the holiday period, keeps the canonical header wordmark, gives the image its full aspect ratio above mobile copy, and restores the normal fallback after December 26. Existing admin overrides retain priority. Pending exact-head CI and production visual verification; no venue data changed.

#638 and #640 merged and verified on production: landing, sitemap, SingBOARD intake and all 14 venue detail routes returned HTTP 200. Oregon-specific hero slot proposed in the existing Main Page Heroes editor, using the existing SingHUB artwork as a temporary fallback until Corey selects seasonal art. Map mode is a separate next step requiring address-reviewed Central Oregon coordinates.

Proposed standalone, indexable /oregon route for the Christmas 2026 trip and ongoing regional discovery. Separate dated holiday evidence from regular venue schedules. Public beta uses a reviewed allowlist; private SCOUT and San Diego canonical sync are unchanged. See [Oregon beta operations](oregon-beta.md). Release requires exact-head validation and production verification.
## November 18 site and automation reconciliation

Audit traced repeated sync failures to the exporter dropping a verified monthly event with unknown hours, not GitHub token access. The scoped repair preserves source-backed ordinal monthly schedules and reconciles venue summaries against the current canonical workbook (118 venues / 235 events). Production browser audit also reproduced a map Retry crash after WebGL initialization failure; safe partial-layer cleanup and regression coverage are included. See [audit evidence and remaining operational findings](SITE_AUDIT_2026-11-18.md). Local release regressions, data/assets, lint and TypeScript pass; production build, CI, deployment and renewed source-parity verification must be recorded separately. Intermittent Supabase future-issued JWT media failures remain an operational finding; protected secret values were unavailable and no credential change is claimed. A live privilege audit also found two member-write RPCs exposed contrary to repository intent; explicit server-only grants and three trigger search paths were repaired through a managed migration and verified by privilege queries and refreshed advisors. All 233 sitemap URLs returned HTTP 200.

## November 14 scheduled canonical publication recovery (proposed)

The November 14 scheduled publishing job reached `gh pr create` and failed with `Resource not accessible by personal access token`. A scoped workflow change replaces the PAT with GitHub Actions built-in token and explicitly dispatches the `validate.yml` workflow on the exact candidate branch/commit. The scheduled publishing path is limited to `schedule` or deliberate `workflow_dispatch`, not pushes of workflow code. The canonical exporter now preserves `market`, which was unintentionally dropped and caused all 118 venue lines to look different in audit comparisons. GitHub Settings > Actions > General must allow workflow PR creation for this to work. Until a real scheduled candidate passes end-to-end and the integrity audit becomes green, sync health is **not verified**.


## November 14 San Diego venue parity and Fallbrook visibility correction

Investigation confirmed the review spreadsheet (`1xLK...`) is not the production canonical workbook. The actual `SingHUB Source of Truth` workbook (`1E5RhaidevYFCQ90GAQdeQFwT55HlE-mSacM4pdir2Nc`) contains 138 venue IDs, with 118 `app_visible=TRUE`, all 118 present in the committed `public/data/venues.tsv`. Of these 118, 103 are tagged to a San Diego market. No canonical public venue ID was missing from the committed public roster.

The remaining verified discovery defect is geographic: `src/lib/sanDiegoMarket.ts` omitted Fallbrook from its allowed cities, excluding three published Fallbrook venues from San Diego directory/discovery/map. `venue-0150` Katy's Diner also lacked GPS coordinates, preventing its map pin. The source canonical workbook's J1018/K1018 now contain 33.367093/-117.250538, sourced from the Roadtrippers map listing and cross-checked to Katy's Diner's official street address; provenance is recorded in source notes, not described as on-site GPS measurement.

This fix branch adds Fallbrook to the site region filter and data validator, backfills the committed Katy's coordinates and coordinate fallback, and adds fail-closed checks: any published San Diego-market city missing from the discovery filter or lacking coordinates fails public-data validation; a regression compares all 103 local published venue records to the region filter. A floor of 100 locally published venues flags large accidental losses for explicit review.

Branch code and TSV inspection shows 103/103 local records recognized by the amended filter and 103/103 with numeric coordinates; **CI, merge, deployment, and live browser acceptance are separate pending gates until independently verified**. No unverified venue/event was promoted to public status.


## November 6 explicitly authorized Cheers source repair

Corey instructed “make the cheers changes.” Use the existing GitHub Actions Google service-account secrets in a fixed-scope, manual repair workflow; local cloud has no Google credential binding. Default and PR execution are read-only. Explicit apply dispatch requests the Sheets edit scope, reads the venue and Monday/Wednesday rows by stable ID, validates known old values/identity/weekday, rechecks for concurrent edits, writes only planned single cells in one batch, and reads every changed cell back. Preserve unknown/newer facts and refuse unexpected source versions. Existing readers retain their default readonly OAuth scope. Test dry-run/no writes, sparse row addresses, duplicate IDs, unknown facts, concurrency, denied edits, unchanged other cells and idempotency. No claim of an applied source repair until the actual write/read-back run succeeds. No pending listings or production database records are included.

## November 6 protection against stale canonical rollback

Read-only diagnostic audit on 513e9c4 identifies validated-candidate snapshot drift. The failed scheduled publication run 42326751078 reached Create automated data pull request and left candidate 441941b on automation/data-sync-42326751078-1. Comparing that actual candidate finds Cheers' November 5 8:30 PM correction would be replaced with November 2 8 PM facts: one venue and two events. Do not auto-publish that snapshot or repair token permissions first and assume it is safe.

The recency guard rejects changed published schedule/host/location facts when candidate verification predates the published correction or loses its verification date. New rows, newer/equal dated facts, unchanged facts, numeric-coordinate formatting and prose-only edits remain eligible; existing archival/identity checks remain responsible for removals. Emit actionable validation report entries and a safe count annotation before the publication gate. No source dates are fabricated, no canonical data is rewritten, and pending #542 listings stay pending. Canonical source reconciliation and automation-token access are still required; do not suppress the red data audit.

## November 6 canonical audit diagnostics follow-up

After #541/#534 merged as 0ada415, Validate SingHUB and Vercel Production deployment 7613589951 succeeded. Separate Data integrity audit 42315333019 failed, as did pre-release Foundation-main runs 42289119071/42264604479. Continued-on-error step conclusions do not expose original failures; external log downloads are blocked in this environment. The diagnostics branch surfaces original outcomes in API-visible error annotations and a job summary, retaining fail-closed enforcement. It distinguishes actual candidate drift from unavailable/failed candidate generation. Six executions of the actual workflow enforcement script pass for success, individual failures, skipped and missing outcomes. No canonical files, source access, thresholds, production records or GPS rules changed.

Listings #542 remain pending at Corey's request. History reconciliation found GPS issue #522's pin correction already merged in #523 on November 3 from Corey's on-site measurement. Main and the current automation candidate both retain 32.77563686977407, -117.02808214995181. Add a regression for that on-site reading; physical-device acceptance remains distinct. Do not change coordinates, radius or verified/self-reported distinctions.

## November 6 Foundation Pass catch-up reconciliation

Combined #541/#534 on current main `1f3eaa4`, preserving Foundation caches, venue-scoped read-only SingBOARD, seasonal Cheers hours, verified schedules and consolidated KJ identities. Restored Bryon.Bea signup/tip links from owner commit c737655; current nonblank live links win, and venue signup is scheduled-night dependent rather than geofenced. Admin Perks & Redemptions stays authorized before private reads, distinguishes singer screen presentations from staff redemption, and now warns when the project cap truncates below the requested limit.

Local validation: 43 focused tests, build/TypeScript, data/asset checks and lint pass (zero errors, 51 warnings). Actual report markup rendered with read-only synthetic fixtures at 390/1280 px passes complete/capped/error previews; this does not establish live venue metrics. No production SQL, record writes or upstream Sheet edits. The final host phone check exposed webfont-failure overflow; scoped icon slots and shrinkable link columns address it without changing profile data or artwork. Source/CI/deployment remain separate evidence. See [fresh open-PR reconciliation](OPEN_PR_AUDIT_2026-11-06.md) for dispositions, retained unique work and remaining gates; #542 schedules stay separate.

## November 4 authorized main merge and production release

Corey explicitly approved main merges and their automatic Vercel production deployment in this session. #527 merged at c486fc5; no production SQL or manual database record writes were authorized or performed. The remaining validated account, calendar, sales/support and KJ policy changes are combined in #531 to land their overlapping history together. #529/#530/#532 heads are retained in the combined ancestry. #530's earlier published ref was incorrect; it was repaired without force-pushing and its actual calendar changes are included in this combined validation.

Combined validation on current main: production build/TypeScript and lint pass (52 warnings, zero errors). Broad test run: 153 pass and six fail; all six failures reproduce on current main (stale Radar copy expectation and five historical CSS-provenance checks), so no new test failures were introduced. All six browser suites pass against the combined production build: account/callback, achievement/reduced motion, actual jacket PNG exports, sales/support/admin gate, weekly/partial calendars and SingHERE policies/tips/performance handoff. Fixtures are synthetic and were removed after local checks; CI prepares them before build. No live email, account, receipt, subscription, award or database mutation was made during validation. Locked brand assets from #533 remain intact. Evidence is retained at `/workspace/singhub-review-evidence/merge-release`.

Production deployment state and actual live CPU/quota impact remain separate observations; passing preview/build checks do not establish real-user acceptance or live Google field parity. Hosted email templates and production SQL are unchanged by this release.

## November 4 venue sales/support reconciliation (#497 / #503, not deployed)

Stacked on the validated #505/#508/#517 account reconciliation. Combines free claim/correction intake, Partner inquiries, support reporting and protected real-venue sales tools. Keeps the $59 standard pricing disclosure, distinguishes enhanced examples from paid Partners and never activates paid rights from a claim. Restores main's every-submission owner notification behavior, including its fallback operator recipient, while preserving persistence-before-notification and success if optional email delivery fails. Button-only email recovery and the navigation font fallback remain intact. No links advertise the unmerged #501 terms route as available. #501/#502 policy drafts remain separate review work.

Local validation: 25 tests pass, including mocked persistence/notification order/failure, legacy notification retention, category-only same-origin auth diagnostics and rejection of sensitive extra fields/non-object submissions. Production build/TypeScript and lint pass (zero errors, 52 warnings). Chromium tests at 390/1280px pass support submission (intercepted), free claims, public venue examples and the admin-protected sales kit. Local Basic Auth uses a fixture-only password. No real email, account, subscription, agreement, database write or production deployment occurred. Screenshot evidence is retained in `/workspace/singhub-review-evidence/sales-support`.

## November 4 account PR reconciliation (#505 / #508 / #517, not deployed)

Combined current-main branch retains actual award tiers and earning criteria, safe action-preserving email return paths, button-only sign-in/template, and achievement reveal/history/acknowledgement. The achievements anchor belongs to history; there are no duplicate IDs. Account navigation uses a native SVG account symbol and bounded icon slots so unavailable Google icon fonts cannot widen phone layouts. The source email template does not change the hosted Supabase template. Existing migration files were retained, not executed; historical applied-state claims were not reverified.

Local validation: 16 focused tests pass, production build and TypeScript pass, lint has zero errors and 52 warnings (one additional existing-PR image warning). System Chromium acceptance passes sign-in/signup, navigation, expired callbacks and external-redirect rejection at 360/390/768/1440px; achievement presentation/replay at 360/390/1440px and reduced motion; actual jacket portrait and earned-award PNG exports at 390/1440px. Browser auth requests are intercepted and awards are synthetic. No real email, user, award or receipt was created. Review evidence is retained outside the checkout in `/workspace/singhub-review-evidence/account`. Live member acceptance and hosted email/template activation remain release gates. No main merge or production deployment.

## November 4 weekly calendar reconciliation (#359 / #365, not deployed)

Ports the overlapping weekly-first calendar work onto current main rather than replacing the old component wholesale. Retains main's partial-calendar prop/disclaimer and category-dot classification, uses the venue's San Diego calendar date, and gives each expandable calendar a unique control target. Partial calendars say "Open listed dates calendar" and never claim a complete monthly schedule. Current Living Board profile integration is unchanged. Includes the same navigation-font fallback fix as the account reconciliation so phone validation works without external icon fonts.

Local validation: 13 regression tests, production build/TypeScript and lint (zero errors, 51 warnings) pass. Chromium checks pass weekly/month expansion, previous/next week navigation, category colors, separate control IDs and partial-schedule messaging at 390/1280px, without horizontal overflow or runtime errors. Synthetic fixture source was removed after validation; CI prepares it before build. Screenshots are retained outside the checkout in `/workspace/singhub-review-evidence/calendar`. No main merge, production deployment, canonical schedule edits or database writes.

## November 4 SingHERE/KJ rules reconciliation (#335 / #344, not deployed)

Reconciles remaining host-confirmed rotation guidance, optional canonical singer guidelines, editor save/load/dirty tracking and signup URL validation on top of #527. Retains current host-night signup/tip links, the direct performance/account handoff, host identity holds, canonical KJ corrections and Following UI. Current navigation/footer and host-guideline styling satisfy the older #335 presentation goals; they are not replaced with the old layouts. The unique Following helper and SQL are retained as source reference only; no schema changes or notifications are activated.

Live host fetch now includes A:AZ: the old A:AE range excluded the committed signup_link field at AF. This is covered by a range regression and does not change schedules or host IDs. Live Google parity and production CPU/quota telemetry remain unverified.

Local validation: 26 tests pass, including API policy round-trip/rejection with mocked persistence, canonical/media precedence, signup URL validation, current handoffs, owner-scoped Following and #527 regressions. Production build/TypeScript and lint pass (zero errors, 51 existing warnings). Chromium checks at 390/1280px verify confirmed/blank policies, credentialed signup rejection, current tip links, direct performance handoff and the legacy dialog. Only synthetic fixture data was used. No production write, SQL execution, main merge or production deployment.

## November 4 runtime request reduction (PR #527, not deployed)

Retains the consolidated KJ profile corrections from #528. Replaces the unverified TSV-default strategy with live host rows cached for 15 minutes by workbook/tab; explicit `HOST_PROFILES_LIVE_SHEETS=false` remains an emergency snapshot override. Successful live reads retain all public fields and media overrides. Failed refreshes throw inside the Next cache so an existing good value is retained; a cold failure falls back to the canonical snapshot without caching null over the live source.

React request memoization shares venue parsing/media reads and same-slug host loads across metadata and page rendering without a cross-request media TTL. A local production-mode JT’s request invoked the venue-media loader three times before this change and once after; a second fresh request also invoked it once, confirming request isolation. Evidence JSON is retained at `/workspace/singhub-review-evidence/runtime`. This is a loader invocation count, not Vercel CPU telemetry.

Warm instances reuse OAuth tokens until one minute before expiry, coalesce concurrent exchanges/identical Sheet requests, and pause upstream retries for one minute after failure. Both external fetches have ten-second deadlines. Mocked concurrency, quota recovery, token expiry/401, live-field freshness, source isolation, media rendering data and identity-hold tests pass. This demonstrates request reduction in controlled tests, not a measured Vercel CPU reduction. Live Sheet parity, actual project quota/CPU telemetry and preview acceptance require configured service access. Local validation: 23 tests, data/asset guardrails, production build/TypeScript and lint (51 existing warnings, zero errors) pass. Local production-mode HTTP checks passed for hosts, two KJ profiles, JT’s venue, sitemap and account; five unauthenticated admin requests were rejected. No production database records, production settings or deployment were changed.

## October 25 Merch Table menu link

Adds Merch Table to the shared desktop More menu and mobile More menu, linking directly to https://whiteinkcreates.com/pages/singhub-merch-table. Menu-only change on current main after #469; no homepage, account, Shopify theme or canonical data changes. Source validation and production verification are recorded in the associated PR.

## October 20 verified venue/KJ reconciliation

Reapplies selected #434/#363/#429/#431 data on main 7abcf243, preserving all 112 venue IDs, all 208 existing event IDs, venue GPS/media/Partner flags, and Katy's first/last Tuesday rows from #436. Adds only Saddle Bar's verified untimed Wednesday event. Includes #423 Glyph slug/College Area and legacy redirect, #426 Jason G/Savor affiliation, and the canonical Ed/Katie favorite spots missing from #428. Keeps latest #428 host enrichment.

Corey confirmed 2026-11-12: Hearth House Rodney and Werewolf Rodney are the same host (canonical host_id rodney). Removed prior identity hold; Hearth House Tuesday–Thursday gigs belong to the existing Rodney host profile, along with Werewolf Friday–Sunday. No duplicate host created. James remains retained but inactive/hidden. Company gigs belong to ALL MIC LONG, with independent Devyn/Mikey profiles preserved and Mikey's stale bio/unconfirmed affiliation removed.

Local verification: data guardrails, 4 listing guardrail tests, 77 existing regression tests and 3 new identity/sync regressions pass; production build and TypeScript pass; lint has existing warnings and no errors. Browser acceptance is wired into CI for 16 venue/KJ routes at 390/1440 widths, Glyph redirect, and James 404. Source checks are not production verification.

Canonical repairs completed October 20: backfilled the exact merged #436 Katy venue and two recurring events into Venues_Canonical row 1018 and Events_Canonical rows 1002-1003. Repaired Hearth House description/tags and persisted Poway/Way Point enrichment and Mikey's cleanup, verified by read-back. GitHub's real canonical dry-run exports 112 venues and 209 events without removals. Retain sourced verified weekly events whose start time is unknown; archival/source guardrails remain intact. Hearth House Rodney now links to existing Werewolf host rodney after Corey's identity confirmation on 2026-11-12. Deployment and phone/desktop acceptance are separate gates recorded in the reconciliation PR.

Last reconciled: October 6, 2026 (America/Los_Angeles).
Owner: Corey / CB. Repository: whiteinkcreates/singhub.

## How every chat should use this list

Read this file before continuing launch work. Keep the agreed priorities; do not restart strategy.
Update the relevant row after work, with a date and evidence.
Distinguish source on main, a branch/PR, production verification, and a user-reported test.
Never mark deployed from source alone. Never mark an entire system complete from one passing test.
Unverified items below are audit tasks, not confirmed current bugs.
Read fresh main before editing, and preserve changes from other chats.

Status meanings:
- VERIFIED LIVE: production behavior checked, with evidence.
- USER TEST PASSED: Corey reported a pass; scope is only what he reported.
- ON MAIN: implementation exists in main; current production acceptance is still unverified.
- NEEDS VERIFICATION: prior concern or incomplete evidence.
- TO DO: agreed work without confirmed completion.
- WAITING: external response or dependency.

## Priority and finish lines

| Order | Work | Status | Finish line / next action |
| --- | --- | --- | --- |
| 1 | Hard-line V2 QA and canonical cleanup | NEEDS VERIFICATION | Reconcile current source/live data, imagery, mobile hierarchy, copy and known listing corrections. Hotel closure is today's immediate task after Corey's HIE test. |
| 2 | HIE guest journey and analytics | USER TEST PASSED / analytics NEEDS VERIFICATION | Corey: "HIE test passed" on Oct 6. Do not make him repeat the same flow without a reason. Confirm analytics evidence separately; exact tested steps/device were not enumerated. |
| 3 | Hotel media/admin | NEEDS VERIFICATION | Confirm authenticated upload/save, hero selection, desktop/mobile positioning, source and rights history. Corey previously reported placement controls working. |
| 4 | HIE sales and deployment package | ON MAIN / final acceptance TO DO | Inspect actual package previews and approval state. Add 16:9 digital display from the same render source as its export. Assemble reviewable digital handoff. |
| 5 | Gaslamp hotel outreach | TO DO; HIE contact WAITING | Prepare reusable package first. HIE has already been emailed; no reply reported as of Oct 6. Do not restart first contact or send without explicit authorization. |
| 6 | Reusable KJ profiles and next product layer | AFTER HOTEL CLOSURE | Use submitted forms; define ownership, verification, venue relationships, substitutions and schedule conflicts before premium features. |

## Hotel package: what exists and what remains

Main inspected Oct 5: package version 1.1, admin package page, source manifest and actual print templates.
Evidence: `src/lib/hotelPackage.ts`, `src/lib/hotelPackage.server.ts`,
`src/app/admin/hotels/[slug]/package/page.tsx`, `src/components/hotel/package/`.
Actual HIE guest screenshot is registered in `src/lib/hotelPackageScreenshots.ts`, captured Oct 3.

| Item | Status | Acceptance |
| --- | --- | --- |
| Hotel guest template | ON MAIN; HIE USER TEST PASSED | Reusable `/hotelexperience/[slug]`, config-driven hotel data. |
| HIE sales sheet | ON MAIN | Verify live preview, current real screenshot, source/rights approval and usable digital export. |
| Free Guest Guide / Concierge Edition | ON MAIN | Confirm current branding approvals and both actual previews. |
| Portrait desk inserts | ON MAIN | Two 4 × 6 inch faces on landscape Letter. Screen review only for now. |
| Elevator insert | ON MAIN | 8.5 × 11 inch portrait. Screen review only for now. |
| Tracked hotel QR / source manifest | ON MAIN | Verify actual destination, edition and placement attribution. |
| 16:9 lobby digital display | TO DO | Hotel branding, karaoke message and unique QR. Shared preview/export template. Corey can test a digital display; hotel hardware specs still needed for installation. |
| Rack / concierge card | NEEDS VERIFICATION | Requested in reusable package; no completion evidence in this audit. |
| Shareable pitch/demo link | NEEDS VERIFICATION | Guest link exists; verify a recipient-ready package/demo without requiring admin access. |
| Physical printing and placement test | DEFERRED | Corey is not printing now. Do not make physical testing a prerequisite for the digital handoff. |

HIE admin package: https://singhub.app/admin/hotels/holiday-inn-express-la-mesa/package
Public slug/legacy aliases must be verified before sending new links or generating new QR assets.
Older `/hotel/[slug]` and newer `/hotelexperience/[slug]` need a route/role audit and consolidation.

## Launch QA items to reconcile

- [ ] Saved/favorites and My SingHUB consistency. Prior report: example venue/hotel appeared saved while another account view appeared empty.
- [ ] Hotel plan, email, authentication callback and account persistence. Respect Oct 6 HIE pass; only recheck unresolved scope.
- [ ] Hotel analytics: QR entry, tiers, venue clicks, directions, plan actions and handoff to full SingHUB.
- [ ] JT's: seven-night inclusion in HIE Quick Ride, approximately 5-mile radius; Friday KJ is Will. Verify canonical state before claiming fixed.
- [ ] Reconcile venue/event totals and Kimball, Pour House/Brass Rail, North Bar, Redwing and Regal against canonical sources.
- [ ] Regal is not North Park. Winston's public featuring remains on hold until Corey updates that instruction.
- [ ] Cordova: Corey reported karaoke suspended for at least the rest of 2026. Verify removal/update state.
- [ ] Images: wrong/blurry heroes, oversized portraits, galleries/sliders and missing real venue imagery.
- [ ] Mobile hierarchy, redundant panels, prototype/internal copy and consistent Partner treatments.
- [ ] Main-page heroes: clean full-bleed image with content sliding over it, matching Discovery/Venues direction.
- [ ] SingBOARD blurry hero replacement: verify latest production state.
- [ ] All media choosers: independent desktop/mobile positioning with nudges/sliders. Do not infer sitewide rollout from one working chooser.

## Completed side work: Merch Table

VERIFIED LIVE Oct 5:
- https://whiteinkcreates.com/pages/singhub-merch-table
- My SingHUB button opens the shop in the same tab; return link lands at `/account#merch`.
- Product selection, bag, quantity changes, removal and checkout handoff were checked.
- No purchase was placed during assistant testing.
- PRs [289](https://github.com/whiteinkcreates/singhub/pull/289) and [290](https://github.com/whiteinkcreates/singhub/pull/290) merged; lint/build CI passed.
- Production verification was against merge `0108f78b108160c843856e20c18471b54cec559f`.
- Corey subsequently reported "its done. yay". Do not infer shipping, fulfillment or a completed order from that message.
- Remaining evidence: actual phone QA and a completed test order are not documented.
- Shopify hero source PR [286](https://github.com/whiteinkcreates/singhub/pull/286) was open at last check; reconcile before claiming repository/theme parity.

## Locked decisions

- Gaslamp/Downtown first; HIE La Mesa parallel lighthouse; La Jolla after proof.
- Free: SingHUB Guest Guide. Paid: hotel-forward Concierge Edition, Powered by SingHUB.
- Real property heroes and exact official SingHUB wordmark. No fake hotel architecture/logos or unsupported editorial claims.
- Demo image availability is not permission for public production use.
- Useful complete verified venue pages for everyone; Partner monetizes reach, analytics and tools. No public "Basic Profile" label.
- SingHERE opens signup/queue link or KJ instructions appropriate to the venue.
- Gig Stubs are unique-venue mementos. Crews replaces Circles. Performance sharing optional; Liquid Courage concept discarded.
- In-app Band Notes explainers and selfie/screen-recorded tours are separate work.
- No em dashes.

## Outreach and later work

- HIE: first email sent, no reply reported. Follow-up draft/package preparation can continue while waiting.
- Gaslamp wave 1: AC, Margaritaville, Hard Rock, Horton Grand, Palihotel. Initial contact priority: Margaritaville, Hard Rock, Horton Grand, Palihotel, AC.
- Venue outreach: Corey sent first 10, stopped before Alpine VFW. Do not duplicate those contacts. Free VFW Partner treatment was proposed, not a verified sitewide policy rollout.
- Gig Stubs/check-in capture and KJ submitted data: audit current implementation before new coding.
- KaraokeList integration: strategically important, not assumed operational.
- SCOUT runs have their own operating record; consult `docs/SCOUT_OPERATING_SYSTEM.md` for expansion work.

## Update log

| Date (LA) | Evidence / change |
| --- | --- |
| Oct 13, 2026 | PR #340 proposes KJ Following backed by existing singer_follows, main-page hero editor, Hotels navigation change, optional KJ rules and rotation, and shared SingHERE signup routing. Source on branch only until CI, merge and live QA are verified. |
| Oct 5, 2026 | Merch live round trip, cart and checkout handoff verified; PRs 289/290 merged. |
| Oct 5, 2026 | Hotel package code verified on GitHub/main. Final production package approval/export not verified. |
| Oct 6, 2026 | Corey reported HIE test passed. Requested digital display as part of package; physical printing deferred. |
| Oct 12, 2026 | McGuffie's enhanced profile, 54 source-backed dated events and monthly calendar/CSV-ICS import merged in PR #336 and Vercel production deployment `dpl_CKwBZCUvJnMDV6R278dup9w6oQCZ` reported READY at SHA `887f23d`. Host and karaoke conflicts need venue confirmation; rendered-page QA remains pending. |
| Oct 12, 2026 | Corey verified an incorrect SingHUB Partner badge on McGuffie's prospective enhanced demo. Fix isolates `partnerConfirmed` from `enabled`; unconfirmed profiles retain enhanced content with no Partner claim, default false. See PR for production acceptance status. |
| Oct 6, 2026 | Created shared launch checklist; main at creation: `c7169724988b11d170bf5bf4a774ab6944fffbd7`. |

## October 14 hotel hero safety implementation

Fresh branch `fix/hotel-hero-publication-safety` from main `500d6c7`; selectively replaces the missing protections in stale draft #334, following reconciliation #342. Public guest guides and social metadata now require exact-image approval or a recorded license; blank overrides retain eligible registry imagery as one asset. Missing/broken guest heroes use a compact dark background, preserving the sticky hero, light scrim and swipe sections. Admin replacements remain staged while the server retains the last approved image and crop. Explicit review promotes the replacement; concurrent saves fail rather than overwrite an intervening save.

Corey explicitly authorized approval of the existing saved hotel hero images on October 14, stating that he made the images. Eleven exact saved URLs were approved and independently read back with matching review URLs. Existing URLs, focal positions, responsive placements and branding approvals were preserved. This is an owner approval record, not independent provenance research. No unsaved registry photo or future replacement was automatically approved.

Local resolver/rights, package, analytics, plan-email and crop tests: 28 passed. Lint: zero errors, 34 existing warnings. Production build passes. Real-route isolated browser matrix and deployed-preview acceptance are tracked separately; do not infer live verification from these source checks. No production fixture writes.

## October 14 hotel media deletion follow-up

PR #364 is merged at `db053a8` and production hero rendering was checked on mobile/desktop for Orli, Grande Colonial and Hard Rock. Grande Colonial does have a registered exterior photo; its absent saved profile previously prevented public approval. Following Corey's confirmation and prior approval instruction, that exact registry image was selected and approved without replacing another profile.

Follow-up branch `fix/hotel-media-delete` adds hotel upload deletion with saved-usage checks across staged/published heroes and section imagery. Clear hero is an explicit no-photo choice; blank overrides without that choice retain earlier safety behavior. No real upload is deleted during testing. Merge/production checks are separate from source implementation.

## October 16 recurring data workflow failures

Diagnosed scheduled sync run 38967814752 from actual job logs: the canonical 1st Street Bar record (venue-0148, Venues_Canonical row 1017) was public but missing GPS coordinates. Added latitude 33.0439095 and longitude -117.2937621 from the venue homepage's official Google Maps link https://goo.gl/maps/sQhR2GNL4Y52 and recorded that evidence in source_notes. No schedule or host inference changed.

The daily integrity audit additionally rejected the expired one-time Sugar Monkey event event-sugar-monkey-el-segundo-2026-10-14. Events_Canonical row 226 is now archived, app_visible FALSE, with a dated archive reason. The historical event and source evidence remain retained; no weekly recurrence was inferred.

The scheduled sync rerun passed preflight, generation, check:data and test:data, then merged its normal automated PR #384 at c9ddbf1806a6ecb7769f16e8dcd59f1cbf4df864. The resulting full integrity audit run 38968955517 passed freshness, candidate validation and canonical drift checks. These are GitHub source/data checks, not a claim of rendered production deployment verification. Guardrails and alert settings were preserved.

A separate Validate SingHUB run 38968946562 on the short-lived bot data PR had no jobs. Its GitHub annotation says: "This workflow run required approval but was not approved before it expired." GitHub rejects retrying that expired run. This approval-expiry issue is distinct from the repaired scheduled data failures and remains unresolved; do not report all workflows green.


## October 16 bot PR approval follow-up

Prepared a workflow change using repository secret SINGHUB_AUTOMATION_TOKEN only for PR creation, following GitHub's documented automation-token behavior. The publisher waits for Validate SingHUB on the exact generated commit and pins that head during merge. Missing credentials or failed validation leave public data unmodified by that attempt. Source preparation is not end-to-end verification: credential setup and a real changed-data sync remain required. See docs/DATA_SYNC_AUTOMATION.md.


Corey reported credential setup complete on October 16. PR #386 previously passed Validate SingHUB and canonical candidate validation. Added an authenticated repository-read step to verify the configured credential during publishing without fabricating canonical data; activation and live workflow results are tracked separately from the setup report.


October 16 activation evidence: PR #386 merged at 99f4a37948762539e6169c233523094385a182cf after GitHub Validate SingHUB and candidate validation passed. After Corey saved the repository secret, sync run 38972370607 rerun passed the authenticated credential check, generated-data guardrails and all four data regression tests, finishing successfully. Main validation run 38972370656 and integrity audit 38972370853 also passed. No public-facing data changes were pending, so PR creation, exact-head validation waiting and merge were correctly skipped. The next real changed-data sync remains the end-to-end acceptance for those steps; do not report that path as already exercised.

## October 15–16: Combined Backyard / V2 integration PR #382

The combined PR reconciles Karaoke+ / Backyard (#373), public index heroes (#378), and Free / Partner offers (#380), excluding separate Shopify and SingBOARD work. Earlier preview run 38841377801 on c8b5d73 passed 24 responsive route checks, with sticky heroes and initial same-night checks. The initial live Other request email failed and was subsequently corrected: a preview Resend delivery was confirmed at 9462c5f, not production.

October 16 fixes on the review branch exclude unconfirmed venue screenings from weekday KARAOKE+ badges, make karaoke start-time buckets apply to the same eligible Karaoke+ night, and refresh direct Backyard mobile navigation browser tests for 360/390/768/900/1440 widths. The latest validation and screenshot matrix must pass on the reconciled commit before production approval. Emoji category art remains deliberately unchanged pending approved assets. Partner Event Drop (#374), Shopify #381 and SingBOARD updates remain separate.

This merge reconciliation preserves latest main data, canonical sync automation and its approval-expiry fix. Neither this documentation entry nor preview READY status proves production release.

## Backyard category artwork, October 16, 2026

- Branch `feat/backyard-category-art-oct16`, based on current main `936b88d`.
- Loaded Corey's approved 11 photographic category tiles as 960px WebP assets. Football uses the corrected version with the paper removed. Labels remain HTML below the square artwork.
- Added Comedy and Bowling category filters using existing source-backed Grand Comedy Club and Punch Bowl highlights. Bowling remains an amenity across day filters. Other now uses generic activity-request copy rather than already-covered bowling/cornhole examples.
- Local focused lint and seven existing Backyard integration tests passed. Production build passed. CI phone/desktop image loading, square framing, overflow, category results and day-filter checks passed in run 39002841240. Merged via #396 at 910e13a; Vercel production dpl_6tcFWAWYRn5SUDMGkUUDsJCV2ZSD is READY, assigned to singhub.app. Production browser acceptance is being completed.

## My SingHUB jacket/account completion, October 16, 2026

- Clean branch `fix/my-jacket-account-completion-oct16` from main `936b88d`; existing sign-in and personal QR implementations retained.
- Exports gated until the signed-in account is fully loaded. Export failures/busy state surface in the open jacket dialog. Incomplete image decoding prevents a broken download.
- The first 18 sleeve stars retain their existing positions; a gold +N counter preserves the exact overflow count, including exports.
- Account refresh clears previous data; auth changes invalidate in-flight reads so another member's alias/awards cannot return after sign-out/switching accounts.
- Automated checks cover delayed account data, sign-out races, account switch, read failure, export gating, 43 performances, real portrait/award PNG downloads and surfaced export failure. No achievement data or migrations changed. Browser fixtures use explicitly synthetic awards; live member acceptance remains distinct.
- The existing award artwork remains the existing design reference; no new patch art is approved by this code pass. #395 planned-appearances API remains a separate handoff.

## Backyard activity-to-results flow, October 16, 2026

Corey reported an abrupt transition from category artwork into venue cards. The initial Backyard landing now ends with the activity choices and request control, without the unfiltered venue list. Choosing an activity reveals its matching venues under an explicit category heading and scrolls to the results; submitted search/day filters also reveal results. Other stays after results rather than interrupting the category-to-venue transition. Existing activity/source/day safeguards are retained. Focused browser checks cover initial absence of venue cards, selected Bowling result and result anchor on phone/desktop. Release acceptance pending CI and deployment.


## My SingHUB remaining debt, October 17–18, 2026

Coordinated against main bd14ea6 after the homepage hero parity fix #412 merged. That process owns `src/app/page.tsx` and `src/app/landing.css`; this work changes neither. Upcoming Gigs #403, Karaoke Radar #404, private plans and the personal QR remain in place. The QR stays inside My SingHUB. Existing drafts #405 and #406 are reconciled in this combined branch rather than merged from their older bases.

- SingHERE's “I just sang” goes directly to the selected venue's song form, including for an already signed-in member. Signed-out email returns preserve the venue. Optional performance sharing remains available separately.
- New song forms default to the existing Los Angeles karaoke-night date, which rolls at 4 AM. Singers can still choose an earlier date. Existing saved performance dates are used as recorded, never inferred from the later logging timestamp.
- My Tour adds distinct confirmed check-in nights and distinct performance dates. Multiple songs or venues on one date count once. Songs do not create check-ins. Both owner-scoped histories paginate beyond 1,000 rows; pending and other members' visits remain excluded.
- Totals refresh after a save. Auth changes invalidate outstanding Tour reads and clear private results; unavailable totals display a dash rather than a fabricated zero.
- Local lint/build and 11 focused API/account regression tests passed. Phone/desktop isolated full-account browser acceptance and deployment evidence are tracked in [PR #413](https://github.com/whiteinkcreates/singhub/pull/413). Browser fixtures never write production member data.
- Final patch artwork still needs approval. Synthetic browser awards establish export behavior, not acceptance of a real member's earned artwork. Real-member badge/export acceptance remains separate.


## Consistent native dark maps, October 17, 2026

Corey flagged Discovery's white map and My Tour's muddy inverted colors. This branch starts after merged #413 and preserves homepage hero files, account flows and canonical coordinates. A shared MapLibre/Leaflet basemap uses OpenFreeMap's native Dark vector style across Discovery's shared venue map, My Tour and the places map. All three maps offer the same Night / Street toggle, defaulting to Night. Street mode uses native Positron styling. The old raster color-inversion filter is removed. Night labels use brighter native text paint and dark controls; popup auto-pan reserves space for the theme toggle. Venue markers now share the approved neon SH pin across all maps; the viewer location remains a distinct dot. Private rooms retain that SH shape with a cyan glow and explicit PRIVATE tag, backed by canonical venue type. A two-item legend explains regular venues versus private rooms. Venue type/status remain in popups and the obsolete microphone-shape/status-color legend is removed. Popups, bounds, zoom and My Tour resize recovery stay in Leaflet; style/render failures have an explicit retry control. Provider attribution remains visible. OpenFreeMap documents commercial use without registration or API keys.

Validation and production evidence are tracked in the map-style release PR. Phone/desktop browser acceptance must render real vector tiles and labels, exercise theme switching, venue popups, Discovery reopen and zoom, and inspect screenshots. A successful build alone does not establish visual acceptance.

## Merch Table mobile hero reconciliation, October 25, 2026

PR #381's mobile image-fit controls were never applied to the published Shopify theme. The current Shopify MAIN theme is `156364603489` (Updated copy of WhiteInk Bravo 2026). This task starts from current repository main and the actual live SingHUB theme files, preserving its zero-overlay artwork, products, cart code and store settings.

The isolated unpublished duplicate `157062922337`, **SingHUB Merch mobile fix Oct 25**, has the patched section and CSS. Phones show the full scene above the text and CTA; desktop retains its full-screen photo treatment. Normal phone sizes retain the sticky hero; short landscape layouts scroll naturally so controls stay reachable. The theme editor offers independent mobile image sizing and position. No product, price, cart, checkout or canonical venue data is changed.

Shopify's connector permits theme file writes only to unpublished themes and blocks theme publishing. The live theme remains unchanged until Corey publishes the reviewed duplicate in Shopify admin. Source/preview validation and responsive screenshots are recorded in the current Merch Table fix PR; do not report a GitHub merge as a live Shopify release.


## Oregon public inventory reconciliation, December 21, 2026

Compared all 30 Central Oregon SCOUT leads with the 17 public beta profiles. The release adds Commonwealth (direct venue verification, Will Walsh Fri/Sat 10 PM–12:30 AM, no karaoke Dec 25, confirmed Dec 26), Annex Sports Bar (organizer series, Christmas Day advertised only), and Volcanic Theatre Pub (organizer-advertised Tuesdays, variable event calendar and no Dec 22 confirmation). All 20 public profiles have original, venue-specific descriptions; 20 address-matched points, including the General Duffy’s campus location with the Annex event entrance identified separately. Public descriptions draw on venue websites, local tourism/editorial listings and current organizer calendars. Non-karaoke events are separate from karaoke; Dogwood's dated Christmas closure, JC's weekly offerings and Hardtails' website end time are included. No stale or inactive lead is promoted. No primary-market, canonical, or host tables are altered. Future reconciliation must compare SCOUT evidence and public allowlist after every verification round rather than assuming confirmation publishes automatically.


## Oregon discovery-first guide, December 21, 2026

Corey flagged the public guide's excessive closure cards and verification-centric hierarchy. Existing hero artwork retained. Holiday schedule leads with today and upcoming confirmed/advertised shows, past days and schedule changes collapsed; no cancellation cards in show lists, day sharing or Story exports. Holiday date map filters show karaoke opportunities by default; explicitly opt in to see cancellations and unresolved notices. The complete regular directory and 20 venue profiles/map pins remain intact. All original evidence, sources and verified dates remain unchanged; no SCOUT, canonical San Diego, or database changes. After the holiday window, the directory takes precedence. Validation: guardrails and desktop/mobile behavior tracked in the release PR; production alias verification remains required.


## Christmas Week Santa hero, December 21, 2026

At Corey's request, moved the existing Santa flyover artwork to the top of the Christmas Week section on /oregon, at full content width and its original aspect ratio. The separately editable main Oregon alley hero and the discovery-first show schedule, collapsed cancellations, directory, profiles and data remain unchanged. Mobile and desktop browser checks verify Santa precedes the schedule and fills the section width. Production verification tracked through the release PR.

## Oregon Capitol confirmation, December 22, 2026

Direct host email from Lorin Atzen on December 21 supersedes previously published calendar end times: December 22 and 23 karaoke runs 8 PM until close, no karaoke December 24; no exact closing hour or venue closure inferred. Recurring Tuesday and Wednesday schedule retains occasional Thursday availability. Added host bio and public Instagram/SoundCloud links to the existing venue profile. SCOUT evidence reconciled; no other newly confirmed Oregon corrections identified. Commonwealth and JC's were already published. No unrelated market or hero changes.

## Rich’s San Diego Phase 1, December 23, 2026

Review branch only (`richs-phase-1-review`, draft PR #662). Owner supplied five main-room photos and confirmed Jan 7, 14, 21 karaoke. Stage nightclub-first enhanced profile, gallery, venue calendar, confirmed dates without inferring karaoke times or hosts, and a dated-event label in the editorial template. Production unchanged. Before launch: approve visual preview, reconcile the persisted venue_enhancements profile with the approved version, verify canonical dates and deploy. Karaoke/front-room photos expected in January.

## Rich’s Phase 1 launch preparation, December 25, 2026

Corey approved moving from review to the permanent public profile. Added official weekly nightclub hours (https://richssandiego.com/info/), public contact number, owner-confirmed event hours/admission in the dated karaoke rows, and restored the established DJ Niko spotlight independently of date-specific assignments (December 9 recap and prior host confirmation). Actual karaoke start/end times and January host assignments remain unverified. The approved profile must also be persisted in the existing venue_enhancements record after production assets deploy; no automatic 90-day billing/activation change.

## 2027 discovery and device picks | December 25, 2026

Draft PR #664 only. The draft incorporates the Rich’s launch work from main at 922aec3. No production release, database migration, public listing change or outreach. The header uses a 512px proportional PNG export of the supplied canonical artwork. The v37 asset directory stays unchanged. San Diego discovery and the Central Oregon beta remain separate. New community leads go through the existing listing support queue with a required source. Review is required before publication.

- Guests can bookmark a result and follow a live venue or host. My picks keeps them in this browser. Signed-in singers explicitly choose whether to add those picks to their account. Duplicate records preserve existing settings. A partial import keeps the device copy for retry.
- Local evidence from the edited routes and their dependencies: 48 passing tests, TypeScript clean, lint with no errors. Chromium mobile checks covered area choice, city tip with intercepted submit, search, bookmarks, follows, reload, removal, sign-in handoff, install help and tour. Simulated member requests covered consent, partial failure, retry, preserving opt-ins, updating notifications and re-saving. No verification emails or live account writes.
- Release checks still needed: physical phone installation and auth return, separately authorized live data verification, partner and hotel smoke tests, full site parity and owner review. Guest song history, new identity codes and feature artwork remain separate work. A preview is not production approval.

## December 26, 2026 | Singer sign-in and favorites

Draft #664 builds on the venue registry commit 1d2ebba. A blue heart saves venues and a pink heart follows KJs. Venue follows and update preferences stay independent. Singer navigation opens a single email form in place, with the same entry on My SingHUB. Account imports still require consent. Local checks passed for TypeScript, lint, 54 tests including six registry tests, and simulated email request UI. Real email delivery and phone authentication remain unverified. No production release.

## December 26, 2026 | Guest performance log
Draft only. Signed-out I just sang opens a local song log at a known venue. Device songs stay in this browser, separate from account imports and stars. TypeScript, lint and nine auth/registry tests passed. Isolated Chromium component checked save, reload, removal and sign-in focus. Full local Next dev run showed saved song after reload but had chunk/router errors. Recheck on preview and phone before release. No live account writes.

## December 26, 2026 | Metro search and account shortcuts
Draft #664. The directory, discovery and Karaoke+ share scoped city matching. San Diego and San Diego Metro include the existing region. City of San Diego narrows to city only. Keep source inventories separated by market before matching. Phoenix has six initial test cities only and remains staging. No new venue identifiers or publication changes.
Preserve /san-diego-karaoke, /karaoke-tonight-san-diego, /karaoke-near-me and /oregon. Reserve /karaoke/az/phoenix internally. No new routes or sitemap entries. Before publication review verified inventory, distinct local content, canonical links and ongoing maintenance. Keep /account private from search.
Local checks passed for lint, TypeScript, 13 focused tests and 390px Chromium directory filtering and guest account shortcuts with a device pick. Guest song flow also passed on clean rerun after the previous local dev errors. Local media incomplete. Signed-in phone review still needed.

## Proposed compact My SingHUB account dashboard

New scoped draft against current main, preserving the four views, global navigation, all existing member/account records, guest device saves and existing email entry. Compact identity header, Plans first, contextual Songs/Favorites links, guest sign-in reachable without blocking the dashboard, existing explicit auth entry/return paths preserved. No sign-in transport, data model, or other in-flight branches altered. Requires exact-head CI, mobile/desktop visual review and auth return-path QA before release.

# SingHUB 2027 revamp — release contract (Dec 24, 2026)

Target: January 1, 2027, contingent on passing release gates. Never reduce existing functionality, remove SEO routes, interrupt venue partnerships, or infer national market coverage. No production migration or merge without review.

**North Star:** National reach. Local accuracy. Community-driven growth.

**Product principle:** The overarching principle is to make SingHUB increasingly useful as people use it, without making them increasingly aware of the work required to use it.

## Current baseline (main 85422211acaa16cef0216d5375885acd23e76e29)
- `src/components/layout/mainPageHero.css` + `src/app/page.tsx`: sticky photo hero and over-scrolling content already exist. KEEP; preserve full-screen treatment and normal document scroll.
- `BandNotes.tsx`: existing role-specific optional tutorial. IMPROVE and make replay available from menu. Avoid auto-launching or asking for forced registration.
- `PwaInstallManager.tsx`: has manual install events, platform fallbacks, 14-day dismissal, and two-venue visit trigger. IMPROVE within one shared prompt policy, no rival install component. Browser behavior needs device QA.
- `AppNavigation.tsx`: more menu already links support, keep all routes. Review prioritization based on habitual behavior.
- `ClaimListingForm.tsx`, `SupportReportForm.tsx`, `api/submit-listing/route.ts`: existing review inbox. IMPROVE provenance, not a second queue. Host profile currently has external claim/update flow; this slice adds an internal correction link. Reconcile external KJ claim form and SCOUT admin evidence before declaring provenance complete.
- `TipAChair.tsx`: signed-in plans; preserve going/maybe/clear and date/count semantics. IMPROVE with approved actual high-backed chair leaning forward on front feet, backrest resting against bar; never invent a sideways outline. Guest-save migration and approved vector artwork outstanding.
- Production uses Barlow/Barlow Condensed. Preserve existing font fallback; compare HUB-inspired Manrope heading candidate in preview before changing globally.

## Electric Night identity
Dark slate, charcoal, midnight violet; hot pink and electric blue accent only, no cream/beige. Authentic neon white core and halo for selected states; slate/light contrast sections, selective vinyl grooves and smoked glass. Gig Poster headline energy. Keep canonical wordmark unchanged. Individually art SingBOOK, SingBOARD, SingHERE and other approved lockups from canonical brand artwork; no italic/script-font substitutes. Plain-language navigation labels. Blue venue and pink KJ heart; quick press feedback, meaningful pink-to-blue swipe, reduced-motion alternative. No pointless animation.
Use simple language, 44px touch-target starting point, visible keyboard focus, semantic controls, screen reader labels, adequate contrast and predictable low-light readability. Technical complexity is hidden; accessibility is part of functional quality, not cosmetic simplification.

## Source-backed listing review
Separate affected entity/path from **source of information** (firsthand observation, venue or KJ confirmation, public flyer/link, etc.). New venue claims/corrections and listing support reports require a source statement. Persist original notes plus unverified evidence and UTC receipt timestamp in existing inbox, retain original submitter/role, optional links, and retain old-client compatibility. Do not publish until reviewer verifies evidence. In SCOUT/admin reconcile old published field and its source, new claimed value and its source, report/effective dates, evidence confidence, reviewer/decision, previous canonical record and audit history. If conflict remains, label uncertainty rather than overwriting. External KJ claims, existing webhook retention, admin review history and data schema need end-to-end confirmation. Do not store private credentials or publish private evidence or contact details.

## Rollout sequencing
1. Source evidence, shared help entry, style tokens, baseline parity. Test in branch.
2. Apply design system to current routes incrementally: full hero, metro selection, discovery, venue/KJ profiles, My SingHUB, SingBOOK, plans, SingBOARD, hotel and partner surfaces. Keep existing cards, schedules, maps, feeds, claims, QR handoffs, paid partner and account actions. Avoid fake images, counts, times or market availability.
3. Progressive guest saving/following/song history and account upgrade preserving action; preserve authorization for private or administrative functions. Songbook indexed KJ versions only with permission; no access to tracks or invented catalog integrations. Tip a Chair existing date semantics, approved icon.
4. Central prompt policy: first-use optional role tour, manual replay, one unsolicited prompt per session, persistent dismissal, install after demonstrated value; 14-day snooze, suppress in standalone, never when modal/form/sign-in/directions/signup active. Add feature announcements once/release, not wholesale blast. Help and correction links always discoverable. Reuse support/verification flows.
5. National data/SCOUT: permanent state/three-digit city/five-digit venue references, allocated on first canonical physical venue approval, independent of metros. Retain immutable legacy keys, aliases, URLs and cross-market KJ appearances. See [venue ID registry](venue-id-registry.md). Initial inventory assigned December 25, 2026; production routing unchanged. San Diego authority, Central Oregon learning, Phoenix SCOUT deployment, Raleigh/Glendale inbound only until verified readiness. Three acquisition funnels (singers/venues/KJs), city requests require useful local clue, not votes only.
6. Revenue and measurement: protect paid partner delivery, SingBOARD reporting, hotel guides, Perks and attribution. Separate outbound intent from validated outcomes; no claims of actual attendance from clicks. Baseline weekly engaged singers and onboarding completion, no invented targets.

## Release gates
- Main stays untouched until a reviewable preview passes builds, typechecking, lint, regression tests and data guardrails. Preserve redirects, canonical metadata, sitemap/SEO, existing partner links/QRs and public indexability.
- Browser QA on iOS Safari, Android Chrome, desktop, reduced motion, keyboard, screen-reader smoke, narrow mobile, slow networking and error states.
- Test guest signup/verification return, following, planned dates, song+venue history, correction and claim source preservation with test/mocked submissions; never send live operator emails during QA. Verify webhook storage and review handoff with safe fixture environment.
- Compare baseline live functionality route by route, feature flag or reversible release where appropriate. Do not merge partial revamp solely to meet calendar date. If gates fail, preserve live app; advance a smaller tested release first.

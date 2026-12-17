# Central Oregon public beta

Corey approved the standalone, indexable /oregon beta on December 16, 2026. This route is deliberately independent of San Diego's canonical data and navigation. Public data is a reviewed allowlist in src/app/oregon/schedule.json, not a client or server query of private SCOUT records.

- Regular schedules: cite primary venue/KJ pages when available; label organizer listings, reports and conflicts distinctly. Do not infer Christmas hours from recurring hours.
- Holiday schedule: include explicitly dated announcements, conflicts or direct confirmations only. A confirmed or cancelled row requires dated evidence (confirmedOn and confirmation), a source URL and explanatory note. No unverified holiday hours or host assumptions. Review each row and deduplicate by venue and date.
- Public updates: submit a reviewed change to this allowlist, run data checks and build/desktop/mobile QA. Keep private source notes, personal contacts and outreach status in SCOUT. The existing canonical public listing sync remains unchanged.
- SEO: /oregon is server-rendered and indexable, canonical to itself, in the sitemap, with local title, description, social metadata and CollectionPage/ItemList structured data. No unverified Event schema. The December 2026 week remains an archive; regular schedules receive priority after December 26. Refresh outdated seasonal metadata for future Christmas trips.
- Corrections are routed to the existing SingHUB inbox for review; no automatic publication.

## Oregon SingBOARD beta

Venue detail pages are linked from directory cards; temporary sparse profiles are noindex/follow while /oregon remains indexable. The Oregon board form uses the existing private listing-support intake and operator alert, not the San Diego publishing API. No account is required. The public reviewed pins allowlist is src/app/oregon/pins.json; after confirming the identity, date, source, venue, time and rights, publish a reviewed pin using a scoped PR. Keep contact fields private. This is a manual-review MVP, not a live self-publish or automatic canonical sync. No uploaded image assets until a reviewed market-specific media and moderation workflow is available (#639).

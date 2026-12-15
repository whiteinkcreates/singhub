# SingHUB Data Sync Diff

Candidate output compared with the currently committed public data.

## venues.tsv

- Previous non-empty lines: 120
- Candidate non-empty lines: 120
- Added/changed lines: 3
- Removed/changed lines: 3

### Added or changed sample

```text
venue-0145	Watra Night Club	watra-night-club-chicago	basic	ai_scouted	live_bar	Chicago	Archer Heights	Chicago	4758 S Pulaski Rd, Chicago, IL 60632												Chicago, Archer Heights, Karaoke, Travel Find, On the Radar	Chicago nightlife venue saved as a travel karaoke find. A current flyer reports Wednesday karaoke from 9 PM to 2 AM with DJ Oswaldo Rivera.											FALSE	85	Venue identity and 4758 S Pulaski Rd location are corroborated by current business listings. The supplied flyer reports Wednesday karaoke 9 PM-2 AM with DJ Oswaldo Rivera, no cover, and free pizza on the first Wednesday of the month. Schedule is not yet SingHUB-verified.	Corey supplied Facebook karaoke flyer 2026-10-08	Current Chicago business listings		2026-10-08
venue-0147	Sugar Monkey Brewing & Social Club	sugar-monkey-brewing-el-segundo	basic	ai_scouted	live_bar	El Segundo	El Segundo	Los Angeles	339 Indiana St, El Segundo, CA 90245	33.9201903	-118.3974377		@sugarmonkeybrewing								El Segundo, Los Angeles, Brewery, Karaoke, Travel Find, On the Radar, Wednesday Karaoke	El Segundo craft brewery and social club saved to SingHUB Radar after a current first-party karaoke post for Wednesday, October 14, 2026.											FALSE	100	Official Sugar Monkey post advertises Wednesday Night Karaoke on Oct. 14 at 6 PM at 339 Indiana St. Other local event coverage also shows karaoke/game-night activity on multiple Wednesdays, but recurrence is not yet being promoted as verified.	Official @sugarmonkeybrewing Instagram post supplied by Corey 2026-10-13	Current El Segundo business listings; local El Segundo event coverage		2026-10-13
venue-0156	Rocko’s Modern Taphouse	rockos-modern-taphouse	basic	verified	live_bar	San Diego	Hillcrest	Central San Diego	3940 4th Ave, Suite 200, San Diego, CA 92103	32.7491358	-117.1619373	https://rockosmoderntaphouse.com/					Tuesday	7:00 PM	TBD	Chris Woodward	Hillcrest, Local Craft Beer, Dog-Friendly Patio, Arcade Games, Tuesday Karaoke	Hillcrest’s dog-friendly, 90s-inspired taphouse with locally brewed San Diego beer, a second-floor patio, retro arcade games, pool and casual food. Karaoke every Tuesday at 7 PM with Chris Woodward of StudPonyKaraoke.			Casual food menu, wraps, wings, burgers and tater tots; see venue food menu.								FALSE	100	Weekly Tuesday 7 PM confirmed. Rocko's representative identified Chris Woodward of StudPonyKaraoke as KJ. End time still unconfirmed.	Rocko's representative direct message relayed by Corey 2026-12-14	https://rockosmoderntaphouse.com/pages/our-december-calendar	https://sandiegobeer.news/rockos-modern-taphouse/	2026-12-14
```

### Removed or changed sample

```text
venue-0145	Watra Night Club	watra-night-club-chicago	basic	ai_scouted	live_bar	Chicago	Archer Heights		4758 S Pulaski Rd, Chicago, IL 60632												Chicago, Archer Heights, Karaoke, Travel Find, On the Radar	Chicago nightlife venue saved as a travel karaoke find. A current flyer reports Wednesday karaoke from 9 PM to 2 AM with DJ Oswaldo Rivera.											FALSE	85	Venue identity and 4758 S Pulaski Rd location are corroborated by current business listings. The supplied flyer reports Wednesday karaoke 9 PM-2 AM with DJ Oswaldo Rivera, no cover, and free pizza on the first Wednesday of the month. Schedule is not yet SingHUB-verified.	Corey supplied Facebook karaoke flyer 2026-10-08	Current Chicago business listings		2026-10-08
venue-0147	Sugar Monkey Brewing & Social Club	sugar-monkey-brewing-el-segundo	basic	ai_scouted	live_bar	El Segundo	El Segundo		339 Indiana St, El Segundo, CA 90245	33.9201903	-118.3974377		@sugarmonkeybrewing								El Segundo, Los Angeles, Brewery, Karaoke, Travel Find, On the Radar, Wednesday Karaoke	El Segundo craft brewery and social club saved to SingHUB Radar after a current first-party karaoke post for Wednesday, October 14, 2026.											FALSE	100	Official Sugar Monkey post advertises Wednesday Night Karaoke on Oct. 14 at 6 PM at 339 Indiana St. Other local event coverage also shows karaoke/game-night activity on multiple Wednesdays, but recurrence is not yet being promoted as verified.	Official @sugarmonkeybrewing Instagram post supplied by Corey 2026-10-13	Current El Segundo business listings; local El Segundo event coverage		2026-10-13
venue-0156	Rocko’s Modern Taphouse	rockos-modern-taphouse	basic	verified	live_bar	San Diego	Hillcrest	Central San Diego	3940 4th Ave, Suite 200, San Diego, CA 92103	32.7491358	-117.1619373	https://rockosmoderntaphouse.com/					Tuesday	7:00 PM	TBD	Chris Woodward (StudPonyKaraoke)	Hillcrest, Local Craft Beer, Dog-Friendly Patio, Arcade Games, Tuesday Karaoke	Hillcrest’s dog-friendly, 90s-inspired taphouse with locally brewed San Diego beer, a second-floor patio, retro arcade games, pool and casual food. Karaoke every Tuesday starting at 7 PM, hosted by Chris Woodward of StudPonyKaraoke.			Food menu on official website; burgers, wings, wraps, tots and casual favorites mentioned by guests.			Check with venue for age restrictions					FALSE	100	Corey confirmed weekly Tuesday karaoke at 7 PM on 2026-12-14. Rocko's representative directly named Chris Woodward of StudPonyKaraoke as host in message shared 2026-12-14. End time remains unconfirmed.	Rocko's representative direct message relayed by Corey 2026-12-14	https://rockosmoderntaphouse.com/pages/our-december-calendar	https://sandiegobeer.news/rockos-modern-taphouse/	2026-12-14
```

## events_by_night.tsv

- Previous non-empty lines: 235
- Candidate non-empty lines: 235
- Added/changed lines: 1
- Removed/changed lines: 1

### Added or changed sample

```text
weekly-rockos-modern-taphouse-tuesday	venue-0156	Rocko’s Modern Taphouse	rockos-modern-taphouse	Tuesday	7:00 PM	TBD	chris-woodward	Chris Woodward	Chris Woodward	TRUE	active	Karaoke every Tuesday at 7 PM with Chris Woodward (StudPonyKaraoke).	100	Rocko's representative direct message shared by Corey, 2026-12-14	https://rockosmoderntaphouse.com/pages/our-december-calendar	2026-12-14	verified_direct_venue_host_and_weekly_schedule	FALSE
```

### Removed or changed sample

```text
weekly-rockos-modern-taphouse-tuesday	venue-0156	Rocko’s Modern Taphouse	rockos-modern-taphouse	Tuesday	7:00 PM	TBD	chris-woodward	Chris Woodward	Chris Woodward	TRUE	active	Every Tuesday karaoke from 7 PM, hosted by Chris Woodward of StudPonyKaraoke per direct Rocko's venue reply shared with SingHUB on 2026-12-14. End time unconfirmed.	100	Rocko's representative direct message shared by Corey, 2026-12-14	https://rockosmoderntaphouse.com/pages/our-december-calendar	2026-12-14	verified_direct_venue_host_and_weekly_schedule	FALSE
```

## generated_events_review.tsv

- Previous non-empty lines: 1
- Candidate non-empty lines: 1
- Added/changed lines: 0
- Removed/changed lines: 0

- No content changes.

## venue_slug_aliases.tsv

- Previous non-empty lines: 1
- Candidate non-empty lines: 1
- Added/changed lines: 0
- Removed/changed lines: 0

- No content changes.

## sync-metadata.json

- Previous non-empty lines: 10
- Candidate non-empty lines: 10
- Added/changed lines: 3
- Removed/changed lines: 3

### Added or changed sample

```text
  "generatedAt": "2026-12-15T11:33:17.772Z",
  "venues": 119,
  "authoritativeEvents": 234,
```

### Removed or changed sample

```text
  "generatedAt": "2026-12-06T21:55:40.286Z",
  "venues": 118,
  "authoritativeEvents": 233,
```

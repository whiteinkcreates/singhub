# Permanent venue reference IDs

Approved December 25, 2026. Format: `CA-001-00001` (state or territory postal code, three-digit city number within that state, five-digit venue number within that city). IDs are strings. City numbers are assigned as each city gets its first approved physical venue, not alphabetically or in advance. Venue numbers follow approval order within that city. The initial historical ordering was established once using the existing legacy record order. Never reuse a number, even after closure or deletion; retain reserved rows. No city or venue ID changes after assignment, including address corrections, ownership changes, renaming or metro membership changes. New physical locations get their own IDs. Review suspected duplicates before allocating. A duplicate legacy record may point to the same national ID as the primary via an explicitly recorded alias.

The private SingHUB Source of Truth workbook contains `Venue_ID_Registry`, which is authoritative for assignment and includes the existing canonical inventory and Central Oregon beta. `Venues_Canonical.singhub_venue_id` mirrors it. No raw SCOUT lead, nonphysical event producer, or unapproved candidate receives a national venue ID. A number does not imply a current verified schedule, public discovery, or an active market. Keep all existing primary keys, routes, member references, statuses, and metro definitions unchanged. Never publish the private registry wholesale.

## Operator workflow

Use the existing read-only Google Sheets service-account environment. Commands run locally from the repository root; do not put private lookup output into public CI logs.

- `node scripts/venue-id-registry.mjs check` validates the live registry.
- `node scripts/venue-id-registry.mjs lookup REFERENCE` resolves either legacy or national ID (aliases resolve to the primary).
- `node scripts/venue-id-registry.mjs plan --approved-physical LEGACY STATE CITY "Venue name" "Venues_Canonical"` calculates the next available reference. Confirm municipality and physical identity before planning. Reuse established city labels rather than inventing spelling variants.
- One authorized operator at a time: re-read the registry immediately before writing; append the proposed primary row and mirror the ID into the canonical venue row in a single Sheets batch. For a beta venue, retain its existing namespaced key in the registry. Check again and confirm both copies. Do not sort to renumber or recalculate existing IDs. Run the plan again if anything was allocated in the meantime.

The tool proposes and validates; it does not write to Sheets. Automated production allocation will require an authorized, serialized write path and separate review. Public routing continues to use legacy keys until an explicit integration is tested. This foundation does not activate Boston, Maine, Puerto Rico, or other out-of-market listings.

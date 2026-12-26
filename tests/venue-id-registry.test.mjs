import test from "node:test";
import assert from "node:assert/strict";
import { indexRegistry, lookupVenue, parseVenueId, proposeVenueId } from "../scripts/venue-id-registry.mjs";

const primary = (legacy, id, city, extra = {}) => ({
  legacy_key: legacy, singhub_venue_id: id, state: id.slice(0, 2),
  city_at_assignment: city, venue_name: legacy, record_role: "primary", alias_of: "",
  source_inventory: "Venues_Canonical", ...extra,
});
const rows = [
  primary("venue-1", "CA-001-00001", "San Diego", { status_at_assignment: "closed" }),
  primary("venue-2", "CA-001-00003", "San Diego"),
  primary("venue-3", "CA-010-00001", "La Mesa"),
  primary("venue-4", "CA-001-00003", "San Diego", { record_role: "alias", alias_of: "venue-2" }),
  primary("venue-5", "OR-001-00001", "Bend"),
];
const candidate = (overrides = {}) => ({
  legacy_key: "venue-new", state: "CA", city_at_assignment: "San Diego",
  venue_name: "New Room", source_inventory: "Venues_Canonical", approved: true, physicalVenue: true,
  ...overrides,
});

test("parses padded references and rejects zero, malformed or unknown states", () => {
  assert.deepEqual(parseVenueId("PR-001-00001"), { state: "PR", cityNumber: 1, venueNumber: 1 });
  for (const id of ["CA-00-00001", "CA-000-00001", "CA-001-00000", "XX-001-00001"]) assert.throws(() => parseVenueId(id));
});
test("old and new IDs resolve to the same primary, including aliases", () => {
  assert.equal(lookupVenue(rows, "venue-4"), rows[1]);
  assert.equal(lookupVenue(rows, "ca-001-00003"), rows[1]);
  assert.equal(lookupVenue(rows, "VENUE-2"), rows[1]);
  assert.equal(lookupVenue(rows, "missing"), null);
  assert.equal(indexRegistry(rows).byId.size, 4);
});
test("never reuse gaps, closed codes, or city numbers; independent state sequences", () => {
  assert.equal(proposeVenueId(rows, candidate()).singhub_venue_id, "CA-001-00004");
  assert.equal(proposeVenueId(rows, candidate({ city_at_assignment: " san  DIEGO " })).singhub_venue_id, "CA-001-00004");
  assert.equal(proposeVenueId(rows, candidate({ city_at_assignment: "New City" })).singhub_venue_id, "CA-011-00001");
  assert.equal(proposeVenueId(rows, candidate({ state: "ME", city_at_assignment: "Boothbay Harbor" })).singhub_venue_id, "ME-001-00001");
  assert.equal(proposeVenueId(rows, candidate({ state: "OR", city_at_assignment: "Bend" })).singhub_venue_id, "OR-001-00002");
});
test("assignment remains unchanged after location, venue name, and metro edits", () => {
  assert.equal(proposeVenueId(rows, candidate({ legacy_key: "venue-1", state: "ME", city_at_assignment: "Other City", metro: "New Market" })), rows[0]);
});
test("reject duplicate primary and legacy, city conflicts, orphan alias, and unapproved leads", () => {
  assert.throws(() => indexRegistry([...rows, primary("new", "CA-001-00003", "San Diego")]));
  assert.throws(() => indexRegistry([...rows, primary("VENUE-1", "CA-001-00004", "San Diego")]));
  assert.throws(() => indexRegistry([...rows, primary("new", "CA-011-00001", "San Diego")]));
  assert.throws(() => indexRegistry([...rows, primary("new", "CA-010-00002", "Other City")]));
  assert.throws(() => indexRegistry(rows.filter(row => row.legacy_key !== "venue-2")));
  assert.throws(() => proposeVenueId(rows, candidate({ approved: false })));
  assert.throws(() => proposeVenueId(rows, candidate({ physicalVenue: false })));
});
test("checks capacity rather than silently widening the format", () => {
  assert.throws(() => proposeVenueId([primary("last", "CA-999-00001", "Last City")], candidate()));
  assert.throws(() => proposeVenueId([primary("last", "CA-001-99999", "San Diego")], candidate()));
});

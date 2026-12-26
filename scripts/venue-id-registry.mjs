// Private registry tooling. Do not export registry rows into public artifacts.
import fs from "node:fs";
import { pathToFileURL } from "node:url";
import { fetchGoogleSheetRows } from "./google-sheets-api.mjs";

const STATES = new Set("AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY AS GU MP PR VI".split(" "));
const ID = /^([A-Z]{2})-(\d{3})-(\d{5})$/;
const clean = value => String(value ?? "").trim();
const cityKey = value => clean(value).normalize("NFC").toLowerCase().replace(/\s+/g, " ");
const pad = (value, width) => String(value).padStart(width, "0");
const fail = message => { throw new Error(message); };

export function parseVenueId(value) {
  const match = ID.exec(clean(value));
  if (!match || !STATES.has(match[1]) || !Number(match[2]) || !Number(match[3])) {
    fail("Invalid venue reference: " + value);
  }
  return { state: match[1], cityNumber: Number(match[2]), venueNumber: Number(match[3]) };
}

export function indexRegistry(rows) {
  const byLegacy = new Map();
  const byId = new Map();
  const cityByName = new Map();
  const cityByNumber = new Map();
  const maxCity = new Map();
  const maxVenue = new Map();

  for (const row of rows) {
    const legacy = clean(row.legacy_key);
    const id = clean(row.singhub_venue_id);
    const { state, cityNumber, venueNumber } = parseVenueId(id);
    const city = cityKey(row.city_at_assignment);
    if (!legacy || !city || !clean(row.venue_name) || clean(row.state) !== state) fail("Incomplete or inconsistent registry row: " + legacy);
    if (byLegacy.has(legacy.toLowerCase())) fail("Duplicate legacy key: " + legacy);
    byLegacy.set(legacy.toLowerCase(), row);
    if (row.record_role === "alias") continue;
    if (row.record_role !== "primary" || clean(row.alias_of)) fail("Invalid registry role: " + legacy);
    if (byId.has(id)) fail("Duplicate primary venue reference: " + id);
    byId.set(id, row);
    const nameKey = state + ":" + city;
    const numberKey = state + ":" + cityNumber;
    if (cityByName.has(nameKey) && cityByName.get(nameKey) !== cityNumber) fail("City has conflicting numbers: " + nameKey);
    if (cityByNumber.has(numberKey) && cityByNumber.get(numberKey) !== city) fail("City number has conflicting names: " + numberKey);
    cityByName.set(nameKey, cityNumber);
    cityByNumber.set(numberKey, city);
    maxCity.set(state, Math.max(maxCity.get(state) ?? 0, cityNumber));
    maxVenue.set(numberKey, Math.max(maxVenue.get(numberKey) ?? 0, venueNumber));
  }
  for (const row of rows) {
    if (row.record_role !== "alias") continue;
    const primary = byLegacy.get(clean(row.alias_of).toLowerCase());
    if (!primary || primary.record_role !== "primary" || primary.singhub_venue_id !== row.singhub_venue_id ||
      primary.state !== row.state || cityKey(primary.city_at_assignment) !== cityKey(row.city_at_assignment)) {
      fail("Alias does not resolve to its primary venue: " + row.legacy_key);
    }
  }
  return { byLegacy, byId, cityByName, maxCity, maxVenue };
}

export function lookupVenue(rows, reference) {
  const { byLegacy, byId } = indexRegistry(rows);
  const match = byLegacy.get(clean(reference).toLowerCase()) || byId.get(clean(reference).toUpperCase());
  if (!match) return null;
  return match.record_role === "alias" ? byLegacy.get(clean(match.alias_of).toLowerCase()) : match;
}

// Allocation only for a confirmed physical venue with a canonical legacy key.
// The operator must serialize allocation and commit both sheet entries together.
export function proposeVenueId(rows, candidate) {
  const { byLegacy, cityByName, maxCity, maxVenue } = indexRegistry(rows);
  const legacy = clean(candidate.legacy_key);
  const state = clean(candidate.state).toUpperCase();
  const city = clean(candidate.city_at_assignment);
  if (!legacy || !STATES.has(state) || !city || !clean(candidate.venue_name) ||
      !clean(candidate.source_inventory) || candidate.approved !== true || candidate.physicalVenue !== true) {
    fail("Allocation requires a reviewed canonical physical venue, valid state, city, name, and source inventory.");
  }
  const existing = byLegacy.get(legacy.toLowerCase());
  if (existing) return existing; // Never reassign based on edits to location or status.
  const cityNumber = cityByName.get(state + ":" + cityKey(city)) ?? ((maxCity.get(state) ?? 0) + 1);
  const venueNumber = (maxVenue.get(state + ":" + cityNumber) ?? 0) + 1;
  if (cityNumber > 999 || venueNumber > 99999) fail("Venue reference number capacity exceeded.");
  return {
    legacy_key: legacy,
    singhub_venue_id: state + "-" + pad(cityNumber, 3) + "-" + pad(venueNumber, 5),
    venue_name: clean(candidate.venue_name),
    state,
    city_at_assignment: city,
    record_role: "primary",
    alias_of: "",
    source_inventory: clean(candidate.source_inventory),
    status_at_assignment: clean(candidate.status_at_assignment) || "approved",
    assigned_on: clean(candidate.assigned_on) || new Date().toISOString().slice(0, 10),
  };
}

export async function readRegistry() {
  const config = JSON.parse(fs.readFileSync(new URL("../config/data-sources.json", import.meta.url), "utf8"));
  const sheetId = process.env.GOOGLE_SHEETS_ID || process.env.SINGHUB_SHEET_ID || config.defaultSourceSheetId;
  return fetchGoogleSheetRows(sheetId, "Venue_ID_Registry", "A:J");
}

async function main() {
  const [command, ...args] = process.argv.slice(2);
  if (!["check", "lookup", "plan"].includes(command)) fail("Usage: venue-id-registry.mjs check | lookup REFERENCE | plan --approved-physical LEGACY STATE CITY NAME SOURCE");
  const rows = await readRegistry();
  if (!rows.length) fail("Registry is empty; do not allocate.");
  if (command === "check") {
    const index = indexRegistry(rows);
    console.log(JSON.stringify({ rows: rows.length, venues: index.byId.size, cities: index.cityByName.size }));
  } else if (command === "lookup") {
    if (args.length !== 1) fail("Supply one legacy or national reference.");
    const result = lookupVenue(rows, args[0]);
    if (!result) fail("Venue reference not found.");
    console.log(JSON.stringify(result, null, 2));
  } else {
    if (args.length !== 6 || args[0] !== "--approved-physical") fail("Plan requires --approved-physical LEGACY STATE CITY NAME SOURCE");
    const [, legacy_key, state, city_at_assignment, venue_name, source_inventory] = args;
    console.log(JSON.stringify(proposeVenueId(rows, { legacy_key, state, city_at_assignment, venue_name, source_inventory, approved: true, physicalVenue: true }), null, 2));
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch(error => { console.error(error.message); process.exitCode = 1; });
}

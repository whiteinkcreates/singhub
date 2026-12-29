import { approvedWork } from "./profileLinks";
import { cache } from "react";
import fs from "node:fs";
import { unstable_cache } from "next/cache";
import { getHostMediaOverrides } from "@/lib/hostMedia.server";
import { HOST_DIRECTORY_MEDIA_KEY, type HostMediaSettings } from "@/lib/hostMedia";
import path from "node:path";
import type {
  HostEntityType,
  HostGig,
  HostOrganizationType,
  HostProfile,
  HostProfileCompletionLevel,
  HostWeekday,
  KaraokeEventListing,
} from "@/types";
import { getKaraokeEventListings } from "@/lib/eventData";
import { getSanDiegoNightlifeWeekday } from "@/lib/nightlifeTime";
import {
  getGoogleSheetRows,
  GoogleSheetsConfigurationError,
  type GoogleSheetRow,
} from "@/lib/googleSheets";
import { getSourceSheetId, getSourceTab } from "@/lib/sourceOfTruth";
import { parseTsv, type TsvRow } from "@/lib/tsv";
import { getVenueListings } from "@/lib/venueData";

const FALLBACK_DATA_PATH = path.join(
  process.cwd(),
  "public",
  "data",
  "kj_profiles.tsv",
);

export const HOST_WEEKDAYS: HostWeekday[] = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

export type HostSourceRow = Record<string, string>;

const HOST_CONFIRMED_STATUSES = new Set([
  "form_response",
  "direct_submission",
  "host_confirmed",
]);

function getOptionalValue(value: string | undefined) {
  const trimmedValue = value?.trim();
  return trimmedValue ? trimmedValue : undefined;
}

function parseBoolean(value: string | undefined) {
  return /^(true|yes|1|featured)$/i.test(value?.trim() || "");
}

function parseList(value: string | undefined) {
  if (!value) return [];
  return value
    .split(/[,;]/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function getCell(row: HostSourceRow, columnName: string) {
  return getOptionalValue(row[columnName]);
}

function getCellAny(row: HostSourceRow, columnNames: string[]) {
  for (const columnName of columnNames) {
    const value = getCell(row, columnName);
    if (value) return value;
  }

  return undefined;
}

function normalizeStatus(value: string | undefined) {
  return value?.trim().toLowerCase() || "draft";
}

function normalizeEntityType(value: string | undefined): HostEntityType {
  return value?.trim().toLowerCase() === "organization"
    ? "organization"
    : "individual";
}

function normalizeOrganizationType(
  value: string | undefined,
): HostOrganizationType | undefined {
  const normalized = value?.trim().toLowerCase().replace(/[\s/-]+/g, "_");
  if (!normalized) return undefined;

  const aliases: Record<string, HostOrganizationType> = {
    kj_company: "kj_company",
    karaoke_company: "kj_company",
    entertainment_company: "entertainment_company",
    karaoke_team: "karaoke_team",
    entertainment_collective: "entertainment_collective",
    collective: "entertainment_collective",
    live_band_producer: "live_band_producer",
    live_band: "live_band_producer",
    producer: "live_band_producer",
    other: "other",
  };

  return aliases[normalized] || "other";
}

function isActiveStatus(value: string | undefined) {
  return normalizeStatus(value) === "active";
}

function isVisible(row: HostSourceRow) {
  const appVisible = getCell(row, "app_visible");
  return parseBoolean(appVisible);
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function createSlug(value: string) {
  return slugify(value) || "host";
}

export function normalizeInstagramHandle(value: string | undefined) {
  const trimmedValue = getOptionalValue(value);
  if (!trimmedValue) return undefined;

  const withoutProtocol = trimmedValue.replace(
    /^https?:\/\/(www\.)?instagram\.com\//i,
    "",
  );
  return (
    withoutProtocol.replace(/^@/, "").replace(/\/.*$/, "").trim() || undefined
  );
}

function normalizeInstagramUrl(value: string | undefined) {
  const trimmedValue = getOptionalValue(value);
  if (!trimmedValue) return undefined;
  if (/^https?:\/\//i.test(trimmedValue)) return trimmedValue;

  const handle = normalizeInstagramHandle(trimmedValue);
  return handle ? `https://www.instagram.com/${handle}` : undefined;
}

function normalizeFormDay(
  value: string | undefined,
): HostWeekday | undefined {
  if (!value) return undefined;
  const normalizedValue = value.trim().toLowerCase().replace(/\.$/, "");
  const dayAliases: Record<string, HostWeekday> = {
    mon: "Monday",
    monday: "Monday",
    tue: "Tuesday",
    tues: "Tuesday",
    tuesday: "Tuesday",
    wed: "Wednesday",
    weds: "Wednesday",
    wednesday: "Wednesday",
    thu: "Thursday",
    thur: "Thursday",
    thurs: "Thursday",
    thursday: "Thursday",
    fri: "Friday",
    friday: "Friday",
    sat: "Saturday",
    saturday: "Saturday",
    sun: "Sunday",
    sunday: "Sunday",
  };

  return dayAliases[normalizedValue];
}

function emptySchedule(): Record<HostWeekday, HostGig[]> {
  return HOST_WEEKDAYS.reduce<Record<HostWeekday, HostGig[]>>(
    (schedule, day) => {
      schedule[day] = [];
      return schedule;
    },
    {} as Record<HostWeekday, HostGig[]>,
  );
}

export function parseDayGigs(dayCell: string | undefined): HostGig[] {
  if (!dayCell?.trim()) return [];

  return dayCell
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [venueName = "", time = "", neighborhood = "", venueId = ""] =
        line.split("|").map((part) => part.trim());

      return {
        venueName,
        time,
        neighborhood: getOptionalValue(neighborhood),
        venueId: getOptionalValue(venueId),
        raw: line,
      };
    })
    .filter((gig) => gig.venueName || gig.time || gig.neighborhood);
}

export function parseHostSchedule(row: HostSourceRow) {
  return HOST_WEEKDAYS.reduce<Record<HostWeekday, HostGig[]>>(
    (schedule, day) => {
      schedule[day] = parseDayGigs(row[day]);
      return schedule;
    },
    emptySchedule(),
  );
}

function cleanIdentity(value: string | undefined) {
  return (value || "")
    .toLowerCase()
    .replace(/\([^)]*\)/g, " ")
    .replace(/[@'’]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function splitIdentity(value: string | undefined) {
  if (!value) return [];
  const values = [value];

  if (value.includes("/")) {
    values.push(...value.split("/"));
  }

  return Array.from(new Set(values.map(cleanIdentity).filter(Boolean)));
}

function getHostAliases(host: HostProfile) {
  return Array.from(
    new Set([
      ...splitIdentity(host.hostName),
      ...splitIdentity(host.publicDisplayName),
    ]),
  );
}

function getEventHostCandidates(event: KaraokeEventListing) {
  return splitIdentity(event.hostName);
}

function getEventDays(value: string): HostWeekday[] {
  const normalized = value.toLowerCase();

  return HOST_WEEKDAYS.filter((day) => {
    const dayValue = day.toLowerCase();
    const shortValue = dayValue.slice(0, 3);
    return (
      new RegExp(`\\b${dayValue}\\b`, "i").test(normalized) ||
      new RegExp(`\\b${shortValue}\\b`, "i").test(normalized)
    );
  });
}

function formatEventTime(event: KaraokeEventListing) {
  if (event.startTime && event.endTime) {
    return `${event.startTime} - ${event.endTime}`;
  }
  return event.startTime || event.endTime || "";
}

function eventToGig(
  event: KaraokeEventListing,
  neighborhood?: string,
): HostGig {
  const time = formatEventTime(event);

  return {
    venueName: event.venueName,
    time,
    neighborhood: getOptionalValue(neighborhood),
    venueId: event.venueSlug,
    raw: [event.venueName, time, neighborhood, event.venueSlug]
      .filter(Boolean)
      .join(" | "),
  };
}

function attachCanonicalSchedules(
  hosts: HostProfile[],
  events: KaraokeEventListing[],
  venues: Awaited<ReturnType<typeof getVenueListings>>,
) {
  if (events.length === 0) return hosts;

  const venuesBySlug = new Map(venues.map((venue) => [venue.slug, venue]));
  const hostsById = new Map(hosts.map((host) => [host.hostId, host]));
  const aliases = new Map<string, HostProfile[]>();

  for (const host of hosts) {
    for (const alias of getHostAliases(host)) {
      aliases.set(alias, [...(aliases.get(alias) || []), host]);
    }
  }

  for (const host of hosts) {
    host.schedule = emptySchedule();
  }

  for (const event of events) {
    // A weekly/shareable schedule must not include one-offs, alternating weeks or monthly gigs.
    if (
      !event.recurring &&
      !/^(daily|daily availability|weekly \(seasonal\))$/i.test(event.recurrencePattern || "")
    ) continue;
    // Corey confirmed 2026-11-12 that Rodney at Hearth House and Werewolf is one host.
    const matchedHosts = new Set<HostProfile>();

    if (event.hostId) {
      const host = hostsById.get(event.hostId);
      if (host) matchedHosts.add(host);
    } else {
      for (const candidate of getEventHostCandidates(event)) {
        const candidateHosts = aliases.get(candidate) || [];
        if (candidateHosts.length === 1) {
          matchedHosts.add(candidateHosts[0]);
        }
      }
    }

    if (matchedHosts.size === 0) continue;

    const days = getEventDays(event.karaokeDay);
    if (days.length === 0) continue;

    for (const host of matchedHosts) {
      for (const day of days) {
        const gig = eventToGig(
          event,
          venuesBySlug.get(event.venueSlug)?.neighborhood,
        );
        const duplicate = host.schedule[day].some(
          (existing) =>
            existing.venueId === gig.venueId && existing.time === gig.time,
        );

        if (!duplicate) {
          host.schedule[day].push(gig);
        }
      }
    }
  }

  return hosts;
}

export function getProfileCompletionLevel(
  host: Omit<HostProfile, "profileCompletionLevel">,
): HostProfileCompletionLevel {
  const weeklyGigs = HOST_WEEKDAYS.flatMap((day) => host.schedule[day]);
  const hasAnySchedule = weeklyGigs.some(
    (gig) => gig.venueName && gig.time,
  );
  const hasBasicProfile =
    isActiveStatus(host.status) &&
    Boolean(host.slug) &&
    Boolean(host.publicDisplayName) &&
    Boolean(
      host.instagramUrl ||
        host.instagramHandle ||
        host.bio ||
        hasAnySchedule,
    );

  if (!hasBasicProfile) return "incomplete";

  const hasEnhancedFields = Boolean(
    host.profileImageUrl ||
      host.logoUrl ||
      host.bio ||
      host.vibeTags.length > 0 ||
      host.primaryAreas.length > 0 ||
      host.tiktokUrl ||
      host.websiteUrl ||
      host.privateEvents ||
      host.favoriteKaraokeSpots,
  );

  return hasEnhancedFields ? "enhanced" : "basic";
}

// Owner-provided public links recovered from unmerged c737655 (2026-10-21).
// Only fill missing links for this stable host identity; current live values win.
const RECOVERED_HOST_LINKS: Readonly<Partial<Record<string, { signupLink: string; tipLink: string }>>> = {
  "bryon-bea": {
    signupLink: "https://www.karafun.com/089042",
    tipLink: "https://venmo.com/u/bryon_bea",
  },
};

function rowToHost(row: HostSourceRow): HostProfile {
  const hostName =
    getCellAny(row, [
      "host_name",
      "KJ / Host Name",
      "KJ / Host / Company Name",
    ]) || "";
  const publicDisplayName =
    getCellAny(row, ["public_display_name", "Public Display Name"]) ||
    hostName;
  const slug =
    getCellAny(row, ["slug", "Slug"]) ||
    createSlug(publicDisplayName || hostName);
  const instagramUrl = normalizeInstagramUrl(
    getCellAny(row, ["instagram_url", "Instagram URL"]) ||
      getCellAny(row, ["instagram_handle", "Instagram Handle"]),
  );

  const hostId = getCellAny(row, ["host_id", "Host ID"]) || slug;
  const recoveredLinks = RECOVERED_HOST_LINKS[hostId];
  const baseHost = {
    status: normalizeStatus(getCellAny(row, ["status", "Status"])),
    entityType: normalizeEntityType(
      getCellAny(row, ["entity_type", "Entity Type"]),
    ),
    organizationType: normalizeOrganizationType(
      getCellAny(row, ["organization_type", "Organization Type"]),
    ),
    affiliationId: getCellAny(row, [
      "affiliation_id",
      "Affiliation ID",
      "KJ Group / Affiliation",
    ]),
    hostId,
    slug,
    hostName,
    publicDisplayName,
    profileImageUrl: getCellAny(row, [
      "profile_image_url",
      "Profile Image URL",
    ]),
    logoUrl: getCellAny(row, ["logo_url", "Logo URL"]),
    instagramUrl,
    instagramHandle: normalizeInstagramHandle(
      instagramUrl ||
        getCellAny(row, ["instagram_handle", "Instagram Handle"]),
    ),
    tiktokUrl: getCellAny(row, ["tiktok_url", "TikTok URL"]),
    websiteUrl: getCellAny(row, ["website_url", "Website URL"]),
    tipLink: getCellAny(row, ["tip_link", "Tip Link"]) || recoveredLinks?.tipLink,
    beyondTheMic: approvedWork(
      getCellAny(row, ["beyond_the_mic_approved"]),
      getCellAny(row, ["beyond_the_mic_json"]),
    ),
    bookingLink: getCellAny(row, ["booking_link", "Booking Link"]),
    signupLink: getCellAny(row, ["signup_link", "Signup Link"]) || recoveredLinks?.signupLink,
    bio: getCellAny(row, ["bio", "Bio"]),
    rotationPolicy: getCellAny(row, ["rotation_policy", "Rotation Policy", "KJ Rotation Rules"]),
    singerGuidelines: getCellAny(row, ["singer_guidelines", "Singer Guidelines", "KJ House Rules"]),
    vibeTags: parseList(getCellAny(row, ["vibe_tags", "Vibe Tags"])),
    primaryAreas: parseList(
      getCellAny(row, ["primary_areas", "Primary Areas"]),
    ),
    schedule: parseHostSchedule(row),
    privateEvents: getCellAny(row, ["private_events", "Private Events?"]),
    featured: parseBoolean(getCellAny(row, ["featured", "Featured?"])),
    notes: getCellAny(row, ["notes", "Notes"]),
    lastUpdated: getCellAny(row, ["last_updated", "Last Updated"]),
    verificationStatus: getCellAny(row, [
      "verification_status",
      "Verification Status",
    ]),
    source: getCellAny(row, ["source", "Source"]),
    formResponseTimestamp: getCellAny(row, [
      "form_response_timestamp",
      "Form Response Timestamp",
    ]),
    contactEmail: getCellAny(row, [
      "contact_email_internal",
      "Contact Email",
    ]),
    tagRepostPermission: getCellAny(row, [
      "tag_repost_permission",
      "Tag/Repost Permission",
    ]),
    weeklyStatus: getCellAny(row, ["weekly_status", "Weekly Status"]),
    favoriteKaraokeSpots: getCellAny(row, [
      "favorite_karaoke_spots",
      "Favorite Karaoke Spots",
    ]),
  } satisfies Omit<HostProfile, "profileCompletionLevel">;

  return {
    ...baseHost,
    profileCompletionLevel: getProfileCompletionLevel(baseHost),
  };
}

// Cache successful live rows by workbook and tab. Throwing on refresh failure
// lets Next retain the previous successful value instead of caching a null
// fallback over newer public profile fields.
const getCachedSheetRows = unstable_cache(
  async (sheetId: string, sheetTab: string) =>
    getGoogleSheetRows(sheetId, sheetTab, "A:AZ"),
  ["singhub-host-sheet-rows-v3"],
  { revalidate: 3600 },
);

async function getSheetRows(): Promise<GoogleSheetRow[] | null> {
  // Explicit emergency override only; retain live source parity by default.
  if (process.env.HOST_PROFILES_LIVE_SHEETS === "false") return null;
  try {
    return await getCachedSheetRows(
      getSourceSheetId(),
      getSourceTab("hosts", "GOOGLE_SHEET_HOSTS_TAB", "GOOGLE_SHEET_KJ_PROFILES_TAB"),
    );
  } catch (error) {
    if (!(error instanceof GoogleSheetsConfigurationError)) {
      console.error("Failed to fetch host profiles from Google Sheets; using canonical snapshot", error);
    }
    return null;
  }
}

function getFallbackRows() {
  if (!fs.existsSync(FALLBACK_DATA_PATH)) return [];
  const rows = parseTsv(fs.readFileSync(FALLBACK_DATA_PATH, "utf8"));
  return rows.map((row: TsvRow) => row as HostSourceRow);
}

export function isHostConfirmed(
  host: Pick<HostProfile, "verificationStatus" | "formResponseTimestamp">,
) {
  if (host.formResponseTimestamp) return true;
  const status = host.verificationStatus?.trim().toLowerCase();
  return Boolean(status && HOST_CONFIRMED_STATUSES.has(status));
}

export async function getHosts({includeMedia=true}: {includeMedia?:boolean} = {}) {
  const [sheetRows, events, venues, media] = await Promise.all([
    getSheetRows(),
    getKaraokeEventListings(),
    getVenueListings(),
    includeMedia ? getHostMediaOverrides() : Promise.resolve(new Map<string,HostMediaSettings>()),
  ]);
  const usingSheet = Boolean(sheetRows?.length);
  const rows = usingSheet ? sheetRows || [] : getFallbackRows();

  const parsedHosts = rows
    .map((row) => ({ row, host: rowToHost(row) }))
    .filter(({ host }) => host.slug && host.publicDisplayName);
  const allHostsById = new Map(
    parsedHosts.map(({ host }) => [host.hostId, host]),
  );
  const visibleHostIds = new Set(
    parsedHosts
      .filter(({ row }) => isVisible(row))
      .map(({ host }) => host.hostId),
  );
  const hosts = parsedHosts
    .filter(({ row }) => isVisible(row))
    .map(({ host }) => host);

  attachCanonicalSchedules(hosts, events, venues);

  const directory = media.get(HOST_DIRECTORY_MEDIA_KEY);
  return hosts.map((host) => {
    const settings = media.get(host.slug);
    const organization = host.affiliationId
      ? allHostsById.get(host.affiliationId)
      : undefined;
    const rendered = { ...host,
      affiliationName: organization?.publicDisplayName,
      affiliationSlug:
        organization && visibleHostIds.has(organization.hostId)
          ? organization.slug
          : undefined,
      ...(settings?.portraitUrl === undefined ? {} : { profileImageUrl: settings.portraitUrl || undefined, logoUrl: undefined }),
      profileImagePosition: settings?.portraitPosition,
      portraitPlacement: settings?.portraitPlacement,
      heroPlacement: settings?.heroPlacement,
      directoryHeroPlacement: directory?.heroPlacement,
      houseRules: settings?.houseRules,
      memberPronouns: settings?.memberPronouns,
      rotationPolicy: settings?.rotationPolicy?.trim() || host.rotationPolicy,
      heroImageUrl: settings?.heroUrl || undefined,
      heroImageAlt: settings?.heroAlt,
      gallery: settings?.gallery || [],
      heroPosition: settings?.heroPosition,
      directoryHeroImageUrl: directory?.heroUrl || undefined,
      directoryHeroPosition: directory?.heroPosition,
    };
    return {...rendered, profileCompletionLevel: getProfileCompletionLevel(rendered)};
  });
}

export async function getActiveHosts(options?: {includeMedia?:boolean}) {
  return (await getHosts(options)).filter((host) => isActiveStatus(host.status));
}

export type VenueHostLink = Pick<HostProfile, "hostId" | "slug" | "hostName" | "publicDisplayName" | "bio" | "tipLink" | "signupLink">;

// Public venue pages only need links and display names, not complete KJ
// profiles or media. Cache this lightweight projection across requests.
const getCachedVenueHostLinks = unstable_cache(
  async (): Promise<VenueHostLink[]> =>
    (await getActiveHosts({ includeMedia: false })).map((host) => ({
      hostId: host.hostId,
      slug: host.slug,
      hostName: host.hostName,
      publicDisplayName: host.publicDisplayName,
      bio: host.bio,
      tipLink: host.tipLink,
      signupLink: host.signupLink,
    })),
  ["singhub-public-venue-host-links-v3"],
  { revalidate: 300 },
);

// Preserve ambiguous-name protection in singHereForHostNight by keeping every
// exact name match, rather than selecting a single arbitrary host.
export async function getVenueHostLinks(
  events: readonly KaraokeEventListing[],
  establishedHostIds: readonly string[] = [],
): Promise<VenueHostLink[]> {
  const eventHostIds = new Set([...events.map((event) => event.hostId).filter(Boolean), ...establishedHostIds]);
  const eventHostNames = new Set(
    events.map((event) => event.hostName?.trim().toLowerCase()).filter(Boolean),
  );
  if (!eventHostIds.size && !eventHostNames.size) return [];
  return (await getCachedVenueHostLinks()).filter(
    (host) =>
      eventHostIds.has(host.hostId) ||
      eventHostNames.has(host.hostName.trim().toLowerCase()) ||
      eventHostNames.has(host.publicDisplayName.trim().toLowerCase()),
  );
}

export async function getFeaturedHosts() {
  return (await getActiveHosts()).filter((host) => host.featured);
}

// Metadata and the page share one host-directory load within a render only.
export const getHostBySlug = cache(async (slug: string) => {
  return (await getActiveHosts()).find((host) => host.slug === slug);
});

export function getTodayInLosAngeles(): HostWeekday {
  return getSanDiegoNightlifeWeekday() as HostWeekday;
}

export async function getHostsHostingToday() {
  const today = getTodayInLosAngeles();
  const hosts = await getActiveHosts();

  return hosts
    .flatMap((host) =>
      host.schedule[today].map((gig) => ({ host, gig, day: today })),
    )
    .filter(({ gig }) => Boolean(gig.venueName || gig.time));
}

export function normalizeRawFormSchedule(value: string | undefined) {
  if (!value?.trim()) {
    return {
      days: {} as Partial<Record<HostWeekday, string[]>>,
      notes: [] as string[],
    };
  }

  return value.split(/\r?\n/).reduce(
    (result, line) => {
      const [venueName, neighborhood, day, startTime, endTime] =
        line.split("/").map((part) => part.trim());
      const matchedDay = normalizeFormDay(day);

      if (!venueName || !matchedDay || !startTime) {
        result.notes.push(`Needs Confirmation: ${line}`);
        return result;
      }

      const time = endTime ? `${startTime} - ${endTime}` : startTime;
      const venueId = createSlug(venueName);
      result.days[matchedDay] = [
        ...(result.days[matchedDay] || []),
        `${venueName} | ${time} | ${neighborhood || ""} | ${venueId}`,
      ];
      return result;
    },
    {
      days: {} as Partial<Record<HostWeekday, string[]>>,
      notes: [] as string[],
    },
  );
}

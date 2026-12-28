import type {ResponsiveImagePlacement} from '@/lib/imagePlacement';
export type ListingStatus = "verified" | "ai_scouted" | "claimed";

export type ProfileTier = "basic" | "premium";

export type VenueType = "live_bar" | "private_room" | "event_producer";

export type VenueListing = {
  id: string;
  venueName: string;
  slug: string;
  profileTier: ProfileTier;
  listingStatus: ListingStatus;
  venueType: VenueType;
  city: string;
  neighborhood: string;
  market: string;
  metro: string;
  address: string;
  latitude: number | null;
  longitude: number | null;
  website?: string;
  instagram?: string;
  bannerImageUrl?: string;
  bannerImageAlt?: string;
  bannerImagePlacement?: ResponsiveImagePlacement;
  bannerImagePosition?: "center" | "top" | "bottom" | "left" | "right";
  tickerText?: string;
  lastVerified?: string;
  karaokeDay: string;
  startTime: string;
  endTime: string;
  hostName?: string;
  vibeTags: string[];
  description: string;
  foodSummary?: string;
  singersSay?: string;
  singersSaySource?: string;
  singersSayUpdatedAt?: string;
  hotelWhyHere?: string;
  specials?: string;
  happyHour?: string;
  foodHighlights?: string;
  drinkHighlights?: string;
  parkingInfo?: string;
  agePolicy?: string;
  accessibilityNotes?: string;
  coverCharge?: string;
  reservationLink?: string;
  bookingContact?: string;
  isFeatured: boolean;
  featuredPriority?: number;
  enhancementTagline?: string;
  enhancementAmenities?: string[];
  enhancementStandoutFeatures?: string[];
  /** Public venue offer, advertised as a check-in perk in discovery lists. */
  checkInPerk?: { title: string; days?: string[] };
};

export type KaraokeEventOverride = {
  eventId: string;
  venueSlug: string;
  nightlifeDate: string;
  status: "canceled" | "time_changed" | "host_changed";
  startTime?: string;
  endTime?: string;
  hostId?: string;
  hostName?: string;
  note?: string;
};

export type KaraokeEventListing = {
  dateOverrides?: KaraokeEventOverride[];
  activeOverrideStatus?: KaraokeEventOverride["status"];

  eventId: string;
  venueId: string;
  venueName: string;
  venueSlug: string;
  karaokeDay: string;
  startTime: string;
  endTime: string;
  hostId?: string;
  hostName?: string;
  recurring: boolean;
  recurrencePattern?: string;
  activeStatus: string;
  eventNotes?: string;
  eventConfidenceScore: number | null;
  reviewStatus?: string;
  generated: boolean;
  source1?: string;
  source2?: string;
  lastVerified?: string;
};

export type HostWeekday =
  | "Monday"
  | "Tuesday"
  | "Wednesday"
  | "Thursday"
  | "Friday"
  | "Saturday"
  | "Sunday";

export type HostGig = {
  venueName: string;
  time: string;
  neighborhood?: string;
  venueId?: string;
  raw: string;
};

export type HostProfileCompletionLevel = "basic" | "enhanced" | "incomplete";

export type HostEntityType = "individual" | "organization";

export type HostOrganizationType =
  | "kj_company"
  | "entertainment_company"
  | "karaoke_team"
  | "entertainment_collective"
  | "live_band_producer"
  | "other";

export type HostProfile = {
  heroPlacement?: ResponsiveImagePlacement;
  portraitPlacement?: ResponsiveImagePlacement;
  directoryHeroPlacement?: ResponsiveImagePlacement;
  heroImageUrl?: string;
  heroImageAlt?: string;
  gallery?: {url:string;alt:string;caption?:string;placement?:ResponsiveImagePlacement}[];
  memberPronouns?: string;
  heroPosition?: "center" | "top" | "bottom" | "left" | "right";
  profileImagePosition?: "center" | "top" | "bottom" | "left" | "right";
  directoryHeroImageUrl?: string;
  directoryHeroPosition?: "center" | "top" | "bottom" | "left" | "right";
  status: string;
  entityType: HostEntityType;
  organizationType?: HostOrganizationType;
  affiliationId?: string;
  affiliationName?: string;
  affiliationSlug?: string;
  hostId: string;
  slug: string;
  hostName: string;
  publicDisplayName: string;
  profileImageUrl?: string;
  logoUrl?: string;
  instagramUrl?: string;
  instagramHandle?: string;
  tiktokUrl?: string;
  websiteUrl?: string;
  tipLink?: string;
  bookingLink?: string;
  beyondTheMic?: import("@/lib/profileLinks").Spotlight[];
  signupLink?: string;
  bio?: string;
  vibeTags: string[];
  primaryAreas: string[];
  schedule: Record<HostWeekday, HostGig[]>;
  privateEvents?: string;
  featured: boolean;
  notes?: string;
  lastUpdated?: string;
  verificationStatus?: string;
  source?: string;
  formResponseTimestamp?: string;
  contactEmail?: string;
  tagRepostPermission?: string;
  weeklyStatus?: string;
  favoriteKaraokeSpots?: string;
  houseRules?: string;
  rotationPolicy?: string;
  /** Optional guidance directly supplied in the canonical host sheet. */
  singerGuidelines?: string;
  profileCompletionLevel: HostProfileCompletionLevel;
};

export type ScoutReviewStatus =
  | "new"
  | "needs_review"
  | "needs_ig_review"
  | "needs_call"
  | "likely_active"
  | "confirmed"
  | "false_positive"
  | "stale"
  | "premium_prospect"
  | "basic_listing_approved";

export type ScoutConfidenceLevel = "low" | "medium" | "high" | "verified";

export type ScoutCandidate = {
  candidateId: string;
  venueName: string;
  possibleCity?: string;
  possibleNeighborhood?: string;
  possibleAddress?: string;
  claimedKaraokeDay?: string;
  claimedKaraokeTime?: string;
  hostKjName?: string;
  sourceUrl?: string;
  sourceType?: string;
  evidenceSnippet?: string;
  confidenceScore: number | null;
  confidenceLevel: ScoutConfidenceLevel;
  reviewStatus: ScoutReviewStatus;
  scoutNotes?: string;
  duplicateOf?: string;
  instagramHandle?: string;
  facebookUrl?: string;
  venueWebsite?: string;
  phone?: string;
  email?: string;
  premiumProspect: boolean;
};

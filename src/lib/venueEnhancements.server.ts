import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import {
  getVenueProfileData,
  type VenueEnhancement,
} from "@/lib/venueEnhancements";

type EnhancementRow = {
  slug: string;
  profile: VenueEnhancement;
};

export async function getPersistedVenueEnhancement(slug: string) {
  const fallback = getVenueProfileData(slug);
  // Branch-only partner review: use the staged Rich’s profile, never shared production data.
  if (slug === "richs-san-diego" && process.env.VERCEL_ENV === "preview" && process.env.VERCEL_GIT_COMMIT_REF === "richs-phase-1-review") return fallback;

  try {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from("venue_enhancements")
      .select("slug,profile")
      .eq("slug", slug)
      .maybeSingle();

    if (error) throw error;
    const row = data as EnhancementRow | null;
    if (!row?.profile) return fallback;
    return {
      ...row.profile,
      standoutFeatures: row.profile.standoutFeatures ?? fallback?.standoutFeatures ?? [],
    };
  } catch (error) {
    console.error("Venue enhancement read failed", error);
    return fallback;
  }
}

export async function saveVenueEnhancement(slug: string, profile: VenueEnhancement) {
  const supabase = createAdminClient();
  const { error } = await supabase.from("venue_enhancements").upsert({
    slug,
    profile,
    updated_at: new Date().toISOString(),
  });

  if (error) throw error;
  return profile;
}

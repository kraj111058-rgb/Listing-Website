import { ListingApprovalStatus, ListingStatus } from "@/enums";
import {
  buildUrlsetXml,
  getBaseUrl,
  SitemapUrlEntry,
  xmlResponse,
} from "@/lib/sitemap-helper";
import { supabase, SUPABASE_CONSTANTS } from "@/lib/supabase";
import type { ListingData } from "@/services/listing";

export const dynamic = "force-dynamic";
export const revalidate = 0;

type SitemapListingRow = Pick<ListingData, "slug" | "updated_at" | "created_at">;

export async function GET(request: Request) {
  const baseUrl = getBaseUrl(request);
  const now = new Date();

  let entries: SitemapUrlEntry[] = [];
  try {
    const { data: dbListings, error } = await supabase
      .from(SUPABASE_CONSTANTS.DB_TABLES.LISTINGS)
      .select("slug, updated_at, created_at")
      .eq("approval_status", ListingApprovalStatus.APPROVED)
      .eq("status", ListingStatus.ACTIVE)
      .gt("plan_expires_at", now.toISOString());

    if (!error && dbListings) {
      entries = (dbListings as SitemapListingRow[]).map((listing) => ({
        url: `${baseUrl}/listings/${encodeURIComponent(listing.slug)}`,
        lastModified: listing.updated_at
          ? new Date(listing.updated_at)
          : listing.created_at
            ? new Date(listing.created_at)
            : now,
        changeFrequency: "daily",
        priority: 0.9,
      }));
    }
  } catch {
    entries = [];
  }

  const xml = buildUrlsetXml(entries);
  return xmlResponse(xml);
}

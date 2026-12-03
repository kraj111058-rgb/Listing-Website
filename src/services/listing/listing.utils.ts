import { ListingPlanTier } from "@/enums";

export const DAYS_OF_WEEK = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
] as const;

const NEW_LISTING_WINDOW_MS = 1000 * 60 * 60 * 24 * 7;

/**
 * Checks whether a listing was created within the last 7 days.
 */
export function isListingNew(createdAt?: string | null): boolean {
  if (!createdAt) return false;
  const createdMs = new Date(createdAt).getTime();
  if (Number.isNaN(createdMs)) return false;
  return Date.now() - createdMs <= NEW_LISTING_WINDOW_MS;
}

/**
 * Returns true if the listing plan tier is Featured or Featured Pro.
 */
export function isListingFeatured(
  planTier?: ListingPlanTier | string | null
): boolean {
  return (
    planTier === ListingPlanTier.FEATURED ||
    planTier === ListingPlanTier.FEATURED_PRO
  );
}

/**
 * Formats a 24-hour "HH:mm" string (e.g. "09:00", "21:30") into "09:00 AM" / "09:30 PM".
 */
export function formatTime12h(timeStr?: string | null): string {
  if (!timeStr) return "";
  const trimmed = timeStr.trim();
  const match = trimmed.match(/^(\d{1,2}):(\d{2})(?:\s*(AM|PM))?$/i);
  if (!match) return trimmed;
  if (match[3]) {
    return `${match[1].padStart(2, "0")}:${match[2]} ${match[3].toUpperCase()}`;
  }
  const hour24 = Number(match[1]);
  const minute = match[2];
  if (Number.isNaN(hour24) || hour24 < 0 || hour24 > 23) return trimmed;
  const period = hour24 >= 12 ? "PM" : "AM";
  const hour12 = hour24 % 12 || 12;
  return `${String(hour12).padStart(2, "0")}:${minute} ${period}`;
}

/**
 * Ensures external URLs include a protocol prefix so links resolve externally.
 */
export function normalizeExternalUrl(url?: string | null): string {
  const trimmed = url?.trim();
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

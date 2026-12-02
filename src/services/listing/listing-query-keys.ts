import type { MyListingsQueryParams } from "./listing.types";

export const LISTING_QUERY_KEYS = {
  all: ["listings"] as const,
  myListings: (userId?: string, params?: MyListingsQueryParams) =>
    [...LISTING_QUERY_KEYS.all, "my-listings", userId, params] as const,
  myListingDetail: (id: string, userId?: string) =>
    [...LISTING_QUERY_KEYS.all, "my-listing-detail", id, userId] as const,
  myPlanUsage: (userId?: string) =>
    [...LISTING_QUERY_KEYS.all, "my-plan-usage", userId] as const,
  myListingStats: (userId?: string) =>
    [...LISTING_QUERY_KEYS.all, "my-stats", userId] as const,
} as const;

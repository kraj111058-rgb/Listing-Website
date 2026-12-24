import type {
  MyListingsQueryParams,
  PublicListingsQueryParams,
} from "./listing.types";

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
  publicListings: (params?: PublicListingsQueryParams) =>
    [...LISTING_QUERY_KEYS.all, "public-listings", params] as const,
  publicListingDetail: (slug: string) =>
    [...LISTING_QUERY_KEYS.all, "public-detail", slug] as const,
  similarPublicListings: (
    listingId?: string,
    categoryId?: string | null,
    cityId?: string | null
  ) =>
    [
      ...LISTING_QUERY_KEYS.all,
      "similar-public",
      listingId,
      categoryId,
      cityId,
    ] as const,
} as const;

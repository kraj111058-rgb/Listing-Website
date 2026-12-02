import type { MyServiceProductsQueryParams } from "./service-product.types";

export const SERVICE_PRODUCT_QUERY_KEYS = {
  all: ["listing-services-products"] as const,
  byListing: (listingId: string, params?: MyServiceProductsQueryParams) =>
    [...SERVICE_PRODUCT_QUERY_KEYS.all, "listing", listingId, params] as const,
  summary: (listingId: string) =>
    [...SERVICE_PRODUCT_QUERY_KEYS.all, "summary", listingId] as const,
  publicByListing: (listingId?: string) =>
    [...SERVICE_PRODUCT_QUERY_KEYS.all, "public-listing", listingId] as const,
} as const;

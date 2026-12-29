import type {
  MyGivenReviewsQueryParams,
  ReceivedReviewsQueryParams,
} from "./review.types";

export const REVIEW_QUERY_KEYS = {
  all: ["listing-reviews"] as const,
  publicByListing: (listingId?: string) =>
    [...REVIEW_QUERY_KEYS.all, "public-listing", listingId] as const,
  receivedByOwner: (ownerId?: string, params?: ReceivedReviewsQueryParams) =>
    [...REVIEW_QUERY_KEYS.all, "received", ownerId, params] as const,
  receivedStats: (ownerId?: string, listingId?: string) =>
    [...REVIEW_QUERY_KEYS.all, "received-stats", ownerId, listingId] as const,
  givenByUser: (userId?: string, params?: MyGivenReviewsQueryParams) =>
    [...REVIEW_QUERY_KEYS.all, "given", userId, params] as const,
  myStats: (userId?: string) =>
    [...REVIEW_QUERY_KEYS.all, "my-stats", userId] as const,
} as const;

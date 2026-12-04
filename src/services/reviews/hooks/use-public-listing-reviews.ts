import { useQuery } from "@tanstack/react-query";
import { REVIEW_QUERY_KEYS } from "../review-query-keys";
import { reviewService } from "../review.service";

export function usePublicListingReviews(listingId?: string) {
  return useQuery({
    queryKey: REVIEW_QUERY_KEYS.publicByListing(listingId),
    queryFn: () => reviewService.getPublicListingReviews(listingId!),
    enabled: Boolean(listingId),
  });
}

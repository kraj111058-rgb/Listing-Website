import { useQuery } from "@tanstack/react-query";
import { REVIEW_QUERY_KEYS } from "../review-query-keys";
import { reviewService } from "../review.service";

export function useReceivedReviewStats(ownerId?: string, listingId?: string) {
  return useQuery({
    queryKey: REVIEW_QUERY_KEYS.receivedStats(ownerId, listingId),
    queryFn: () => reviewService.getReceivedReviewStats(ownerId!, listingId),
    enabled: Boolean(ownerId),
  });
}

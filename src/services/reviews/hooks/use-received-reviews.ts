import { useQuery } from "@tanstack/react-query";
import { REVIEW_QUERY_KEYS } from "../review-query-keys";
import { reviewService } from "../review.service";
import type { ReceivedReviewsQueryParams } from "../review.types";

export function useReceivedReviews(
  ownerId?: string,
  params?: ReceivedReviewsQueryParams
) {
  return useQuery({
    queryKey: REVIEW_QUERY_KEYS.receivedByOwner(ownerId, params),
    queryFn: () => reviewService.getReceivedReviews(ownerId!, params),
    enabled: Boolean(ownerId),
  });
}

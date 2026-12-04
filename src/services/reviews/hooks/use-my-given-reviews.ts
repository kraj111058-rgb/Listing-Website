import { useQuery } from "@tanstack/react-query";
import { REVIEW_QUERY_KEYS } from "../review-query-keys";
import { reviewService } from "../review.service";
import type { MyGivenReviewsQueryParams } from "../review.types";

export function useMyGivenReviews(
  userId?: string,
  params?: MyGivenReviewsQueryParams
) {
  return useQuery({
    queryKey: REVIEW_QUERY_KEYS.givenByUser(userId, params),
    queryFn: () => reviewService.getMyGivenReviews(userId!, params),
    enabled: Boolean(userId),
  });
}

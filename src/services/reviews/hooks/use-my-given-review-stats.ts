import { useQuery } from "@tanstack/react-query";
import { REVIEW_QUERY_KEYS } from "../review-query-keys";
import { reviewService } from "../review.service";

export function useMyGivenReviewStats(userId?: string) {
  return useQuery({
    queryKey: REVIEW_QUERY_KEYS.myStats(userId),
    queryFn: () => reviewService.getMyGivenReviewStats(userId!),
    enabled: Boolean(userId),
  });
}

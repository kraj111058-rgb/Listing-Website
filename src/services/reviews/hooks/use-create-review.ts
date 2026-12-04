import { LISTING_QUERY_KEYS } from "@/services/listing/listing-query-keys";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { REVIEW_QUERY_KEYS } from "../review-query-keys";
import { reviewService } from "../review.service";
import type { CreateListingReviewPayload } from "../review.types";

export function useCreateReview() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateListingReviewPayload) =>
      reviewService.createReview(payload),
    onSuccess: () => {
      toast.success("Thank you! Your review has been published.");
      queryClient.invalidateQueries({ queryKey: REVIEW_QUERY_KEYS.all });
      queryClient.invalidateQueries({ queryKey: LISTING_QUERY_KEYS.all });
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
}

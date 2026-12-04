import { LISTING_QUERY_KEYS } from "@/services/listing/listing-query-keys";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { REVIEW_QUERY_KEYS } from "../review-query-keys";
import { reviewService } from "../review.service";

export function useDeleteReview() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => reviewService.deleteReview(id),
    onSuccess: () => {
      toast.success("Review deleted successfully.");
      queryClient.invalidateQueries({ queryKey: REVIEW_QUERY_KEYS.all });
      queryClient.invalidateQueries({ queryKey: LISTING_QUERY_KEYS.all });
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
}

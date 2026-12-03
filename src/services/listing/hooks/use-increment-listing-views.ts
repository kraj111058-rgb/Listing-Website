import { useMutation, useQueryClient } from "@tanstack/react-query";
import { LISTING_QUERY_KEYS } from "../listing-query-keys";
import { listingService } from "../listing.service";

export function useIncrementListingViews() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (listingId: string) => listingService.incrementViews(listingId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: LISTING_QUERY_KEYS.all });
    },
  });
}

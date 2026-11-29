import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { LISTING_QUERY_KEYS } from "../listing-query-keys";
import { listingService } from "../listing.service";
import type { ToggleListingStatusPayload } from "../listing.types";

export function useToggleListingStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: ToggleListingStatusPayload) => listingService.toggleListingStatus(payload),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: LISTING_QUERY_KEYS.all });
      toast.success(`Listing marked as ${updated.status}.`);
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
}

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { LISTING_QUERY_KEYS } from "../listing-query-keys";
import { listingService } from "../listing.service";
import type { UpdateListingPayload } from "../listing.types";

export function useUpdateListing() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateListingPayload; }) => listingService.updateListing(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: LISTING_QUERY_KEYS.all });
      toast.success("Listing updated and sent for admin approval.");
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
}

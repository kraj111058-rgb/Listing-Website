import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { LISTING_QUERY_KEYS } from "../listing-query-keys";
import { listingService } from "../listing.service";

export function useDeleteListing() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => listingService.deleteListing(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: LISTING_QUERY_KEYS.all });
      toast.success("Listing deleted permanently.");
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
}

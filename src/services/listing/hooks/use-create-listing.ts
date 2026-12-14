import { ListingPlanTier } from "@/enums";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { LISTING_QUERY_KEYS } from "../listing-query-keys";
import { listingService } from "../listing.service";
import type { CreateListingPayload } from "../listing.types";

export function useCreateListing() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateListingPayload) => listingService.createListing(payload),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: LISTING_QUERY_KEYS.all });
      if (variables.plan_tier === ListingPlanTier.FREE) {
        toast.success("Business listing submitted for approval!");
      }
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
}

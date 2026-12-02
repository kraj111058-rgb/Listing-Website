import { useQuery } from "@tanstack/react-query";
import { LISTING_QUERY_KEYS } from "../listing-query-keys";
import { listingService } from "../listing.service";

export function useMyListingStats(userId: string) {
  return useQuery({
    queryKey: LISTING_QUERY_KEYS.myListingStats(userId),
    queryFn: () => listingService.getMyListingStats(userId!),
    enabled: Boolean(userId),
  });
}

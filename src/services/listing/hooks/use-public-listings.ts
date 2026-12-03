import { useQuery } from "@tanstack/react-query";
import { LISTING_QUERY_KEYS } from "../listing-query-keys";
import { listingService } from "../listing.service";
import type { PublicListingsQueryParams } from "../listing.types";

export function usePublicListings(params?: PublicListingsQueryParams) {
  return useQuery({
    queryKey: LISTING_QUERY_KEYS.publicListings(params),
    queryFn: () => listingService.getPublicListings(params),
    staleTime: 1000 * 60 * 2,
  });
}

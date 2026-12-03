import { useQuery } from "@tanstack/react-query";
import { LISTING_QUERY_KEYS } from "../listing-query-keys";
import { listingService } from "../listing.service";

export function useSimilarPublicListings(
  listingId?: string,
  categoryId?: string | null,
  limit = 4
) {
  return useQuery({
    queryKey: LISTING_QUERY_KEYS.similarPublicListings(listingId, categoryId),
    queryFn: () =>
      listingService.getSimilarPublicListings(listingId!, categoryId, limit),
    enabled: Boolean(listingId),
    staleTime: 1000 * 60 * 5,
  });
}

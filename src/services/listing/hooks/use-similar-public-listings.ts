import { useQuery } from "@tanstack/react-query";
import { LISTING_QUERY_KEYS } from "../listing-query-keys";
import { listingService } from "../listing.service";

export function useSimilarPublicListings(
  listingId?: string,
  categoryId?: string | null,
  cityId?: string | null,
  limit = 4
) {
  return useQuery({
    queryKey: LISTING_QUERY_KEYS.similarPublicListings(
      listingId,
      categoryId,
      cityId
    ),
    queryFn: () =>
      listingService.getSimilarPublicListings(
        listingId!,
        categoryId,
        cityId,
        limit
      ),
    enabled: Boolean(listingId && categoryId),
    staleTime: 1000 * 60 * 5,
  });
}

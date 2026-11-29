import { useQuery } from "@tanstack/react-query";
import { useCurrentUser } from "@/services/auth";
import { LISTING_QUERY_KEYS } from "../listing-query-keys";
import { listingService } from "../listing.service";
import type { MyListingsQueryParams } from "../listing.types";

export function useMyListings(params?: MyListingsQueryParams) {
  const { data: currentUser, isLoading: isUserLoading } = useCurrentUser();
  const userId = currentUser?.id;

  const query = useQuery({
    queryKey: LISTING_QUERY_KEYS.myListings(userId, params),
    queryFn: () => listingService.getMyListings(userId!, params),
    enabled: Boolean(userId),
  });

  return {
    ...query,
    isLoading: isUserLoading || query.isLoading,
  };
}

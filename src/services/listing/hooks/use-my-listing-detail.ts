import { useQuery } from "@tanstack/react-query";
import { useCurrentUser } from "@/services/auth";
import { LISTING_QUERY_KEYS } from "../listing-query-keys";
import { listingService } from "../listing.service";

export function useMyListingById(id?: string) {
  const { data: currentUser, isLoading: isUserLoading } = useCurrentUser();
  const userId = currentUser?.id;

  const query = useQuery({
    queryKey: LISTING_QUERY_KEYS.myListingDetail(id || "", userId),
    queryFn: () => listingService.getMyListingById(id!, userId!),
    enabled: Boolean(id && userId),
  });

  return {
    ...query,
    isLoading: isUserLoading || query.isLoading,
  };
}

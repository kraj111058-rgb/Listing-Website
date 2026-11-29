import { useQuery } from "@tanstack/react-query";
import { useCurrentUser } from "@/services/auth";
import { LISTING_QUERY_KEYS } from "../listing-query-keys";
import { listingService } from "../listing.service";

export function useMyPlanUsage() {
  const { data: currentUser, isLoading: isUserLoading } = useCurrentUser();
  const userId = currentUser?.id;

  const query = useQuery({
    queryKey: LISTING_QUERY_KEYS.myPlanUsage(userId),
    queryFn: () => listingService.getMyPlanUsageCounts(userId!),
    enabled: Boolean(userId),
  });

  return {
    ...query,
    isLoading: isUserLoading || query.isLoading,
  };
}

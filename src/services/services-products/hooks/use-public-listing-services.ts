import { useQuery } from "@tanstack/react-query";
import { SERVICE_PRODUCT_QUERY_KEYS } from "../service-product-query-keys";
import { serviceProductService } from "../service-product.service";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function usePublicListingServices(listingId?: string) {
  return useQuery({
    queryKey: SERVICE_PRODUCT_QUERY_KEYS.publicByListing(listingId),
    queryFn: () => serviceProductService.getPublicListingServices(listingId!),
    enabled: Boolean(listingId && UUID_REGEX.test(listingId)),
    staleTime: 1000 * 60 * 5,
  });
}

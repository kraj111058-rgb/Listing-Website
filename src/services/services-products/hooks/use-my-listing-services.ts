import { useQuery } from "@tanstack/react-query";
import { SERVICE_PRODUCT_QUERY_KEYS } from "../service-product-query-keys";
import { serviceProductService } from "../service-product.service";
import type { MyServiceProductsQueryParams } from "../service-product.types";

export function useMyListingServices(
  listingId?: string,
  params?: MyServiceProductsQueryParams
) {
  return useQuery({
    queryKey: SERVICE_PRODUCT_QUERY_KEYS.byListing(listingId || "", params),
    queryFn: () => serviceProductService.getMyListingServices(listingId!, params),
    enabled: Boolean(listingId),
  });
}

export function useMyListingServicesSummary(listingId?: string) {
  return useQuery({
    queryKey: SERVICE_PRODUCT_QUERY_KEYS.summary(listingId || ""),
    queryFn: () => serviceProductService.getMyListingServicesSummary(listingId!),
    enabled: Boolean(listingId),
  });
}

import { useQuery } from "@tanstack/react-query";
import { SERVICE_PRODUCT_INQUIRY_QUERY_KEYS } from "../service-product-inquiry-query-keys";
import { serviceProductInquiryService } from "../service-product-inquiry.service";
import type { MyServiceProductInquiriesQueryParams } from "../service-product-inquiry.types";

export function useMyServiceProductInquiries(
  ownerId?: string,
  params?: MyServiceProductInquiriesQueryParams
) {
  return useQuery({
    queryKey: SERVICE_PRODUCT_INQUIRY_QUERY_KEYS.myList(ownerId, params),
    queryFn: () => serviceProductInquiryService.getMyInquiries(ownerId!, params),
    enabled: Boolean(ownerId),
  });
}

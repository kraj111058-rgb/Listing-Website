import { useQuery } from "@tanstack/react-query";
import { PAYMENT_QUERY_KEYS } from "../payment-query-keys";
import { paymentService } from "../payment.service";

export function useLatestRejectedPayment(
  listingId: string,
  enabled: boolean
) {
  return useQuery({
    queryKey: PAYMENT_QUERY_KEYS.latestRejected(listingId),
    queryFn: () => paymentService.getLatestRejectedPayment(listingId!),
    enabled: Boolean(listingId) && enabled,
  });
}

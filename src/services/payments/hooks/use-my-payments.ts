import { useQuery } from "@tanstack/react-query";
import { PAYMENT_QUERY_KEYS } from "../payment-query-keys";
import { paymentService } from "../payment.service";
import type { MyPaymentsQueryParams } from "../payment.types";

export function useMyPayments(userId: string, params: MyPaymentsQueryParams) {
  return useQuery({
    queryKey: PAYMENT_QUERY_KEYS.myList(userId, params),
    queryFn: () => paymentService.getMyPayments(userId!, params),
    enabled: Boolean(userId),
  });
}

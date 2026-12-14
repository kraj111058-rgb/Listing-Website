import { LISTING_QUERY_KEYS } from "@/services/listing/listing-query-keys";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { PAYMENT_QUERY_KEYS } from "../payment-query-keys";
import { paymentService } from "../payment.service";
import type { SubmitPaymentPayload } from "../payment.types";

export function useSubmitPayment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: SubmitPaymentPayload) => paymentService.submitPayment(payload),
    onSuccess: () => {
      toast.success("Payment submitted! Admin will verify your UTR and update the status shortly.");
      queryClient.invalidateQueries({ queryKey: PAYMENT_QUERY_KEYS.all });
      queryClient.invalidateQueries({ queryKey: LISTING_QUERY_KEYS.all });
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
}

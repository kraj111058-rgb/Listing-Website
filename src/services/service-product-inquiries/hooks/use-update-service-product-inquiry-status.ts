import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { SERVICE_PRODUCT_INQUIRY_QUERY_KEYS } from "../service-product-inquiry-query-keys";
import { serviceProductInquiryService } from "../service-product-inquiry.service";
import type { UpdateServiceProductInquiryStatusPayload } from "../service-product-inquiry.types";

export function useUpdateServiceProductInquiryStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateServiceProductInquiryStatusPayload) =>
      serviceProductInquiryService.updateInquiryStatus(payload),
    onSuccess: (_data, variables) => {
      toast.success(`Inquiry marked as ${variables.status}.`);
      queryClient.invalidateQueries({
        queryKey: SERVICE_PRODUCT_INQUIRY_QUERY_KEYS.all,
      });
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
}

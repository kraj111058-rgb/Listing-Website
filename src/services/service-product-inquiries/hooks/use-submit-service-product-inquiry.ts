import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { serviceProductInquiryService } from "../service-product-inquiry.service";
import type { SubmitServiceProductInquiryPayload } from "../service-product-inquiry.types";

export function useSubmitServiceProductInquiry() {
  return useMutation({
    mutationFn: (payload: SubmitServiceProductInquiryPayload) =>
      serviceProductInquiryService.submitInquiry(payload),
    onSuccess: () => {
      toast.success("Inquiry sent successfully! The business owner will contact you soon.");
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
}

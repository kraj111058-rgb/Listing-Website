import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { SERVICE_PRODUCT_INQUIRY_QUERY_KEYS } from "../service-product-inquiry-query-keys";
import { serviceProductInquiryService } from "../service-product-inquiry.service";

export function useDeleteServiceProductInquiry() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => serviceProductInquiryService.deleteInquiry(id),
    onSuccess: () => {
      toast.success("Inquiry deleted successfully.");
      queryClient.invalidateQueries({
        queryKey: SERVICE_PRODUCT_INQUIRY_QUERY_KEYS.all,
      });
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
}

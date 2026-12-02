import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { SERVICE_PRODUCT_QUERY_KEYS } from "../service-product-query-keys";
import { serviceProductService } from "../service-product.service";
import type { UpdateServiceProductPayload } from "../service-product.types";

export function useUpdateListingService() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateServiceProductPayload) =>
      serviceProductService.updateListingService(payload),
    onSuccess: () => {
      toast.success("Service / Product updated successfully.");
      queryClient.invalidateQueries({
        queryKey: SERVICE_PRODUCT_QUERY_KEYS.all,
      });
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
}

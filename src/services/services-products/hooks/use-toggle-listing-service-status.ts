import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { SERVICE_PRODUCT_QUERY_KEYS } from "../service-product-query-keys";
import { serviceProductService } from "../service-product.service";
import type { ToggleServiceProductStatusPayload } from "../service-product.types";

export function useToggleListingServiceStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: ToggleServiceProductStatusPayload) =>
      serviceProductService.toggleListingServiceStatus(payload),
    onSuccess: (data) => {
      toast.success(
        `Service / Product is now ${data.status === "Active" ? "active" : "inactive"}.`
      );
      queryClient.invalidateQueries({
        queryKey: SERVICE_PRODUCT_QUERY_KEYS.all,
      });
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
}

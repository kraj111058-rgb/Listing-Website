import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { LISTING_QUERY_KEYS } from "@/services/listing/listing-query-keys";
import { SERVICE_PRODUCT_QUERY_KEYS } from "../service-product-query-keys";
import { serviceProductService } from "../service-product.service";
import type { CreateServiceProductPayload } from "../service-product.types";

export function useCreateListingService() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateServiceProductPayload) =>
      serviceProductService.createListingService(payload),
    onSuccess: () => {
      toast.success("Service / Product added successfully.");
      queryClient.invalidateQueries({
        queryKey: SERVICE_PRODUCT_QUERY_KEYS.all,
      });
      queryClient.invalidateQueries({
        queryKey: LISTING_QUERY_KEYS.all,
      });
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
}

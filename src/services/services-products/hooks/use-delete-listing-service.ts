import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { LISTING_QUERY_KEYS } from "@/services/listing/listing-query-keys";
import { SERVICE_PRODUCT_QUERY_KEYS } from "../service-product-query-keys";
import { serviceProductService } from "../service-product.service";

export function useDeleteListingService() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => serviceProductService.deleteListingService(id),
    onSuccess: () => {
      toast.success("Service / Product deleted successfully.");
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

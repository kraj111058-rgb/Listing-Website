import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { FAQ_QUERY_KEYS } from "../faq-query-keys";
import { faqService } from "../faq.service";

export function useDeleteFaq() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => faqService.deleteFaq(id),
    onSuccess: () => {
      toast.success("FAQ deleted successfully.");
      queryClient.invalidateQueries({ queryKey: FAQ_QUERY_KEYS.allFaqs });
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
}

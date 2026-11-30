import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { FAQ_QUERY_KEYS } from "../faq-query-keys";
import { faqService } from "../faq.service";
import type { UpdateFaqPayload } from "../faq.types";

export function useUpdateFaq() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateFaqPayload) => faqService.updateFaq(payload),
    onSuccess: () => {
      toast.success("FAQ updated successfully.");
      queryClient.invalidateQueries({ queryKey: FAQ_QUERY_KEYS.allFaqs });
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
}

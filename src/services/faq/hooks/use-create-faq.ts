import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { FAQ_QUERY_KEYS } from "../faq-query-keys";
import { faqService } from "../faq.service";
import type { CreateFaqPayload } from "../faq.types";

export function useCreateFaq() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateFaqPayload) => faqService.createFaq(payload),
    onSuccess: () => {
      toast.success("FAQ submitted successfully. Awaiting admin review.");
      queryClient.invalidateQueries({ queryKey: FAQ_QUERY_KEYS.allFaqs });
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to create FAQ.");
    },
  });
}

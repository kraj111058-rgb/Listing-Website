import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { FAQ_QUERY_KEYS } from "../faq-query-keys";
import { faqService } from "../faq.service";
import type { ToggleFaqStatusPayload } from "../faq.types";

export function useToggleFaqStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: ToggleFaqStatusPayload) =>
      faqService.toggleFaqStatus(payload),
    onSuccess: (data) => {
      toast.success(`FAQ is now ${data.status === "Active" ? "active" : "inactive"}.`);
      queryClient.invalidateQueries({ queryKey: FAQ_QUERY_KEYS.allFaqs });
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
}

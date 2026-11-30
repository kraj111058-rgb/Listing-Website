import { useQuery } from "@tanstack/react-query";
import { FAQ_QUERY_KEYS } from "../faq-query-keys";
import { faqService } from "../faq.service";
import type { MyFaqsQueryParams } from "../faq.types";

export function useMyFaqs(userId?: string, params?: MyFaqsQueryParams) {
  return useQuery({
    queryKey: FAQ_QUERY_KEYS.myFaqs(userId, params),
    queryFn: () => faqService.getMyFaqs(userId!, params),
    enabled: Boolean(userId),
  });
}
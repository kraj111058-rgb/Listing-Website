import { useQuery } from "@tanstack/react-query";
import { FAQ_QUERY_KEYS } from "../faq-query-keys";
import { faqService } from "../faq.service";

export function usePublicListingFaqs(listingId?: string) {
  return useQuery({
    queryKey: FAQ_QUERY_KEYS.publicListingFaqs(listingId),
    queryFn: () => faqService.getPublicListingFaqs(listingId!),
    enabled: Boolean(listingId),
    staleTime: 1000 * 60 * 5,
  });
}

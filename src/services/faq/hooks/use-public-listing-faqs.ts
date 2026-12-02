import { useQuery } from "@tanstack/react-query";
import { FAQ_QUERY_KEYS } from "../faq-query-keys";
import { faqService } from "../faq.service";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function usePublicListingFaqs(listingId?: string) {
  return useQuery({
    queryKey: FAQ_QUERY_KEYS.publicListingFaqs(listingId),
    queryFn: () => faqService.getPublicListingFaqs(listingId!),
    enabled: Boolean(listingId && UUID_REGEX.test(listingId)),
    staleTime: 1000 * 60 * 5,
  });
}

import type { MyFaqsQueryParams } from "./faq.types";

export const FAQ_QUERY_KEYS = {
  allFaqs: ["faqs"] as const,
  myFaqs: (userId?: string, params?: MyFaqsQueryParams) =>
    ["faqs", "my-faqs", userId, params] as const,
  publicListingFaqs: (listingId?: string) =>
    ["faqs", "public-listing", listingId] as const,
} as const;

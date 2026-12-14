import type { MyPaymentsQueryParams } from "./payment.types";

export const PAYMENT_QUERY_KEYS = {
  all: ["payments"] as const,
  myList: (userId?: string, params?: MyPaymentsQueryParams) =>
    [...PAYMENT_QUERY_KEYS.all, "my", userId, params] as const,
  latestRejected: (listingId: string) =>
    [...PAYMENT_QUERY_KEYS.all, "latest-rejected", listingId] as const,
} as const;

import type { MyServiceProductInquiriesQueryParams } from "./service-product-inquiry.types";

export const SERVICE_PRODUCT_INQUIRY_QUERY_KEYS = {
  all: ["service-product-inquiries"] as const,
  myList: (ownerId?: string, params?: MyServiceProductInquiriesQueryParams) =>
    [...SERVICE_PRODUCT_INQUIRY_QUERY_KEYS.all, "owner", ownerId, params] as const,
} as const;

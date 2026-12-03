import type {
  InquiryPreferredContact,
  ServiceProductInquiryStatus,
} from "@/enums";
import type { PaginatedResponse, PaginationParams } from "@/types";
import type { ListingWithRelations } from "../listing/listing.types";
import type { ListingServiceProductData } from "../services-products/service-product.types";

export interface ServiceProductInquiryData {
  id: string;
  listing_id: string;
  service_id?: string | null;
  owner_id: string;
  full_name: string;
  phone: string;
  email: string;
  service: string;
  preferred_contact: InquiryPreferredContact | "WhatsApp" | "Phone";
  message: string;
  status: ServiceProductInquiryStatus | "Pending" | "Resolved" | "Rejected";
  created_at: string;
  updated_at: string;
}

export interface ServiceProductInquiryWithRelations
  extends ServiceProductInquiryData {
  listing?: ListingWithRelations | null;
  service_item?: ListingServiceProductData | null;
}

export interface SubmitServiceProductInquiryPayload {
  listing_id: string;
  service_id?: string | null;
  full_name: string;
  phone: string;
  email: string;
  service: string;
  preferred_contact: InquiryPreferredContact;
  message: string;
}

export interface MyServiceProductInquiriesQueryParams extends PaginationParams {
  search?: string;
  status?: ServiceProductInquiryStatus | "All";
}

export type MyServiceProductInquiriesResponse = PaginatedResponse<ServiceProductInquiryWithRelations>;

export interface UpdateServiceProductInquiryStatusPayload {
  id: string;
  status: ServiceProductInquiryStatus;
}

import type { ListingApprovalStatus, ListingStatus } from "@/enums";
import type { PaginatedResponse, PaginationParams } from "@/types";
import type { ListingWithRelations } from "../listing/listing.types";

export interface ListingFaqData {
  id: string;
  listing_id: string;
  user_id: string;
  question: string;
  answer: string;
  approval_status: ListingApprovalStatus;
  status: ListingStatus;
  rejection_reason?: string | null;
  approved_at?: string | null;
  rejected_at?: string | null;
  created_at: string;
  updated_at: string;
}

export interface ListingFaqWithListing extends ListingFaqData {
  listing?: ListingWithRelations | null;
}

export interface MyFaqsQueryParams extends PaginationParams {
  search?: string;
  approvalStatus?: ListingApprovalStatus | "All";
  listingId?: string;
}

export type MyFaqsResponse = PaginatedResponse<ListingFaqWithListing>;

export interface CreateFaqPayload {
  listing_id: string;
  question: string;
  answer: string;
  status?: ListingStatus;
}

export interface UpdateFaqPayload {
  id: string;
  question: string;
  answer: string;
  status?: ListingStatus;
}

export interface ToggleFaqStatusPayload {
  id: string;
  status: ListingStatus;
}

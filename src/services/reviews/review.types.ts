import type { PaginatedResponse, PaginationParams } from "@/types";
import type { UserProfileData } from "../auth/auth.types";
import type { ListingWithRelations } from "../listing/listing.types";

export interface ListingReviewData {
  id: string;
  listing_id: string;
  user_id: string;
  rating: number;
  comment: string;
  created_at: string;
  updated_at: string;
}

export interface ListingReviewWithRelations extends ListingReviewData {
  reviewer?: UserProfileData | null;
  listing?: ListingWithRelations | null;
}

export interface CreateListingReviewPayload {
  listing_id: string;
  user_id: string;
  rating: number;
  comment: string;
}

export interface UpdateListingReviewPayload {
  id: string;
  user_id: string;
  rating: number;
  comment: string;
}

export interface ReceivedReviewsQueryParams extends PaginationParams {
  listingId?: string;
}

export interface MyGivenReviewsQueryParams extends PaginationParams {
  search?: string;
}

export type ListingReviewsResponse = PaginatedResponse<ListingReviewWithRelations>;

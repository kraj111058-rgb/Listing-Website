import type {
  ListingApprovalStatus,
  ListingPaymentStatus,
  ListingPlanTier,
  ListingStatus,
} from "@/enums";
import type { PaginatedResponse, PaginationParams } from "@/types";
import type { CategoryData } from "../category/category.types";
import type { CityData, StateData } from "../location/location.types";
import type { SubscriptionPlanData } from "../subscription-plan/subscription-plan.types";

export interface ListingData {
  id: string;
  user_id: string;
  category_id: string;
  state_id: string;
  city_id: string;
  plan_id: string;

  name: string;
  slug: string;
  short_description: string;
  full_description: string;
  established?: string | null;
  employees?: string | null;
  gstin?: string | null;
  tags: string[];

  address: string;
  pincode: string;
  latitude?: number | null;
  longitude?: number | null;
  phone: string;
  secondary_phone?: string | null;
  email: string;
  website?: string | null;
  is_24x7: boolean;
  open_time?: string | null;
  close_time?: string | null;
  closed_days: string[];

  logo: string;
  gallery: string[];
  whatsapp?: string | null;
  facebook?: string | null;
  instagram?: string | null;
  twitter?: string | null;
  linkedin?: string | null;
  youtube?: string | null;

  meta_title?: string | null;
  meta_description?: string | null;
  meta_keywords?: string | null;

  plan_tier: ListingPlanTier;
  payment_status?: ListingPaymentStatus | null;
  plan_started_at?: string | null;
  plan_expires_at?: string | null;

  approval_status: ListingApprovalStatus;
  status: ListingStatus;
  rejection_reason?: string | null;
  approved_at?: string | null;
  rejected_at?: string | null;

  views: number;
  rating: number;
  reviews_count: number;

  created_at: string;
  updated_at: string;
}

export interface ListingWithRelations extends ListingData {
  category?: CategoryData | null;
  state?: StateData | null;
  city?: CityData | null;
  plan?: SubscriptionPlanData | null;
}

export interface MyListingsQueryParams extends PaginationParams {
  search?: string;
  approvalStatus?: ListingApprovalStatus | "All";
  planTier?: ListingPlanTier | "All";
}

export type MyListingsResponse = PaginatedResponse<ListingWithRelations>;

export type CreateListingPayload = Omit<
  ListingData,
  | "id"
  | "plan_started_at"
  | "plan_expires_at"
  | "approval_status"
  | "status"
  | "rejection_reason"
  | "approved_at"
  | "rejected_at"
  | "views"
  | "rating"
  | "reviews_count"
  | "created_at"
  | "updated_at"
>;

export type UpdateListingPayload = Partial<
  Omit<CreateListingPayload, "user_id" | "plan_id" | "plan_tier">
>;

export interface ToggleListingStatusPayload {
  id: string;
  status: ListingStatus;
}

export type PlanUsageCountMap = Record<string, number>;

export interface MyListingStatsResponse {
  totalListings: number;
  approvedListings: number;
  pendingListings: number;
  rejectedListings: number;
  activeListings: number;
  totalViews: number;
  totalReviews: number;
  avgRating: number;
  freeTierCount: number;
  featuredActiveCount: number;
  expiredOrExpiringCount: number;
}

export type PublicListingSortBy = "newest" | "rating" | "reviews" | "views" | "featured";

export interface PublicListingsQueryParams extends PaginationParams {
  search?: string;
  categorySlug?: string;
  city?: string;
  minRating?: number;
  featuredOnly?: boolean;
  sortBy?: PublicListingSortBy;
}

export type PublicListingsResponse = PaginatedResponse<ListingWithRelations>;
import {
  ListingPlanTier,
  type PaymentMethod,
  type PaymentStatus,
  type PaymentType,
} from "@/enums";
import type { PaginatedResponse, PaginationParams } from "@/types";
import { UserProfileData } from "../auth";
import type { ListingWithRelations } from "../listing/listing.types";
import type { SubscriptionPlanData } from "../subscription-plan/subscription-plan.types";

export interface PaymentData {
  id: string;
  user_id: string;
  listing_id: string;
  plan_id: string;
  plan_tier: typeof ListingPlanTier.FEATURED | typeof ListingPlanTier.FEATURED_PRO;
  payment_type: PaymentType;
  amount: number;
  currency: string;
  payment_method: PaymentMethod;
  transaction_id: string;
  payment_screenshot?: string | null;
  status: PaymentStatus;
  rejection_reason?: string | null;
  paid_at?: string | null;
  rejected_at?: string | null;
  created_at: string;
  updated_at: string;
}

export interface PaymentWithRelations extends PaymentData {
  listing?: ListingWithRelations | null;
  plan?: SubscriptionPlanData | null;
  user?: UserProfileData | null;
}

export interface SubmitPaymentPayload {
  user_id: string;
  listing_id: string;
  plan_id: string;
  plan_tier: typeof ListingPlanTier.FEATURED | typeof ListingPlanTier.FEATURED_PRO;
  payment_type: PaymentType;
  transaction_id: string;
  payment_screenshot?: string | null;
}

export interface MyPaymentsQueryParams extends PaginationParams {
  status?: PaymentStatus | "All";
}

export type MyPaymentsResponse = PaginatedResponse<PaymentWithRelations>;

export interface LatestRejectedPaymentData {
  id: string;
  transaction_id: string;
  rejection_reason: string | null;
  rejected_at: string | null;
} 
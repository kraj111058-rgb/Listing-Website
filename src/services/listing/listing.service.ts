import { ListingApprovalStatus, ListingPlanTier, ListingStatus } from "@/enums";
import { supabase, SUPABASE_CONSTANTS } from "@/lib/supabase";
import { isPlanExpired } from "@/lib/utils";
import type {
  CreateListingPayload,
  ListingData,
  ListingWithRelations,
  MyListingsQueryParams,
  MyListingsResponse,
  MyListingStatsResponse,
  PlanUsageCountMap,
  ToggleListingStatusPayload,
  UpdateListingPayload,
} from "./listing.types";

const LISTING_WITH_RELATIONS_SELECT = `
  *,
  category:category_id (*),
  state:state_id (*),
  city:city_id (*),
  plan:plan_id (*)
`;

export const listingService = {
  // Fetch owner listings with server-side pagination, search & filters
  getMyListings: async (
    userId: string,
    params?: MyListingsQueryParams
  ): Promise<MyListingsResponse> => {
    const page = params?.page ?? 1;
    const pageLimit = params?.pageLimit ?? 10;
    const search = params?.search?.trim();
    const approvalStatus = params?.approvalStatus;
    const planTier = params?.planTier;

    const from = (page - 1) * pageLimit;
    const to = from + pageLimit - 1;

    let query = supabase
      .from(SUPABASE_CONSTANTS.DB_TABLES.LISTINGS)
      .select(LISTING_WITH_RELATIONS_SELECT, { count: "exact" })
      .eq("user_id", userId);

    if (approvalStatus && approvalStatus !== "All") {
      query = query.eq("approval_status", approvalStatus);
    }

    if (planTier && planTier !== "All") {
      query = query.eq("plan_tier", planTier);
    }

    if (search) {
      const cleanSearch = search.replace(/[,()]/g, "").trim();
      if (cleanSearch) {
        query = query.or(
          `name.ilike.%${cleanSearch}%,slug.ilike.%${cleanSearch}%,address.ilike.%${cleanSearch}%`
        );
      }
    }

    const { data, count, error } = await query
      .order("created_at", { ascending: false })
      .range(from, to);

    if (error) throw new Error(error.message);

    const total = count ?? 0;
    const totalPages = Math.ceil(total / pageLimit);

    return {
      data: (data as ListingWithRelations[]) ?? [],
      total,
      page,
      pageLimit,
      totalPages,
    };
  },

  // Fetch single owner listing by ID
  getMyListingById: async (
    id: string,
    userId: string
  ): Promise<ListingWithRelations | null> => {
    const { data, error } = await supabase
      .from(SUPABASE_CONSTANTS.DB_TABLES.LISTINGS)
      .select(LISTING_WITH_RELATIONS_SELECT)
      .eq("id", id)
      .eq("user_id", userId)
      .maybeSingle();

    if (error) throw new Error(error.message);
    return (data as ListingWithRelations | null) ?? null;
  },

  // Count active/pending non-expired listings per plan_id for listings_limit check
  getMyPlanUsageCounts: async (userId: string): Promise<PlanUsageCountMap> => {
    const { data, error } = await supabase
      .from(SUPABASE_CONSTANTS.DB_TABLES.LISTINGS)
      .select("plan_id, approval_status, plan_expires_at")
      .eq("user_id", userId)
      .in("approval_status", [
        ListingApprovalStatus.PENDING,
        ListingApprovalStatus.APPROVED,
      ]);

    if (error) throw new Error(error.message);

    const now = Date.now();
    const counts: PlanUsageCountMap = {};

    for (const row of data || []) {
      const isActiveSlot =
        row.approval_status === ListingApprovalStatus.PENDING ||
        (row.approval_status === ListingApprovalStatus.APPROVED &&
          (!row.plan_expires_at ||
            new Date(row.plan_expires_at).getTime() > now));

      if (isActiveSlot && row.plan_id) {
        counts[row.plan_id] = (counts[row.plan_id] || 0) + 1;
      }
    }

    return counts;
  },

  // Aggregate user listing stats for dashboard overview & plans summary
  getMyListingStats: async (
    userId: string
  ): Promise<MyListingStatsResponse> => {
    const { data, error } = await supabase
      .from(SUPABASE_CONSTANTS.DB_TABLES.LISTINGS)
      .select("plan_tier, approval_status, status, plan_expires_at, rating, reviews_count")
      .eq("user_id", userId);

    if (error) throw new Error(error.message);

    const rows = data || [];
    const nowMs = Date.now();
    const sevenDaysMs = 1000 * 60 * 60 * 24 * 7;

    let approvedListings = 0;
    let pendingListings = 0;
    let rejectedListings = 0;
    let activeListings = 0;
    let featuredActiveCount = 0;
    let freeTierCount = 0;
    let expiredOrExpiringCount = 0;
    let totalReviews = 0;
    let weightedRatingSum = 0;

    for (const row of rows) {
      const isExpired = isPlanExpired(row.plan_expires_at);

      if (row.plan_tier === ListingPlanTier.FREE) {
        freeTierCount += 1;
      }

      if (row.approval_status === ListingApprovalStatus.APPROVED) {
        approvedListings += 1;
        if (row.status === ListingStatus.ACTIVE && !isExpired) {
          activeListings += 1;
        }
        if (
          !isExpired &&
          (row.plan_tier === ListingPlanTier.FEATURED ||
            row.plan_tier === ListingPlanTier.FEATURED_PRO)
        ) {
          featuredActiveCount += 1;
        }
        if (row.plan_expires_at) {
          const expiresMs = new Date(row.plan_expires_at).getTime();
          if (!Number.isNaN(expiresMs) && expiresMs - nowMs <= sevenDaysMs) {
            expiredOrExpiringCount += 1;
          }
        }
      } else if (row.approval_status === ListingApprovalStatus.PENDING) {
        pendingListings += 1;
      } else if (row.approval_status === ListingApprovalStatus.REJECTED) {
        rejectedListings += 1;
      }

      const reviews = Number(row.reviews_count ?? 0);
      const rating = Number(row.rating ?? 0);
      if (reviews > 0) {
        totalReviews += reviews;
        weightedRatingSum += rating * reviews;
      }
    }

    const avgRating =
      totalReviews > 0
        ? Number((weightedRatingSum / totalReviews).toFixed(1))
        : 0;

    return {
      totalListings: rows.length,
      approvedListings,
      pendingListings,
      rejectedListings,
      activeListings,
      featuredActiveCount,
      freeTierCount,
      expiredOrExpiringCount,
      totalReviews,
      avgRating,
    };
  },

  // Format duplicate unique constraint errors cleanly
  formatListingError: (
    error: { code?: string; message: string; details?: string | null },
    payload?: { name?: string; slug?: string }
  ): Error => {
    if (error.code === "23505") {
      const raw = `${error.message} ${error.details || ""}`.toLowerCase();
      if (raw.includes("unique_listings_slug") || raw.includes("slug")) {
        return new Error(
          payload?.slug
            ? `Listing slug "${payload.slug}" already exists. Please choose a different slug.`
            : "A listing with this URL slug already exists. Please choose a different slug."
        );
      }
      if (raw.includes("unique_listings_name_city")) {
        return new Error(
          payload?.name
            ? `"${payload.name}" is already registered in this city. Please use a branch name or choose another city.`
            : "A business with this name already exists in the selected city."
        );
      }
      return new Error("A listing with these unique details already exists.");
    }
    return new Error(error.message);
  },

  // Create new listing
  createListing: async (payload: CreateListingPayload): Promise<ListingData> => {
    const { data, error } = await supabase
      .from(SUPABASE_CONSTANTS.DB_TABLES.LISTINGS)
      .insert(payload)
      .select()
      .single();

    if (error) throw listingService.formatListingError(error, payload);
    return data as ListingData;
  },

  // Update business listing (DB trigger resets approval_status to Pending)
  updateListing: async (
    id: string,
    payload: UpdateListingPayload
  ): Promise<ListingData> => {
    const { data, error } = await supabase
      .from(SUPABASE_CONSTANTS.DB_TABLES.LISTINGS)
      .update(payload)
      .eq("id", id)
      .select()
      .single();

    if (error) throw listingService.formatListingError(error, payload);
    return data as ListingData;
  },

  // Toggle Active/Inactive visibility on an Approved listing
  toggleListingStatus: async ({
    id,
    status,
  }: ToggleListingStatusPayload): Promise<ListingData> => {
    const { data, error } = await supabase
      .from(SUPABASE_CONSTANTS.DB_TABLES.LISTINGS)
      .update({ status: status as ListingStatus })
      .eq("id", id)
      .select()
      .single();

    if (error) throw new Error(error.message);
    return data as ListingData;
  },

  // Delete listing
  deleteListing: async (id: string): Promise<void> => {
    const { error } = await supabase
      .from(SUPABASE_CONSTANTS.DB_TABLES.LISTINGS)
      .delete()
      .eq("id", id);

    if (error) throw new Error(error.message);
  },
};

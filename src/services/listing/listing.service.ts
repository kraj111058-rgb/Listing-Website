import {
  CategoryStatus,
  ListingApprovalStatus,
  ListingPlanTier,
  ListingStatus,
  LocationStatus,
} from "@/enums";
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
  PublicListingsQueryParams,
  PublicListingsResponse,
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
      .select("plan_tier, approval_status, status, plan_expires_at, rating, reviews_count, views")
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
    let totalViews = 0;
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

      totalViews += Number(row.views ?? 0);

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
      totalViews,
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

  // Fetch public live listings (Approved + Active + Non-Expired) with filters, sorting & pagination
  getPublicListings: async (
    params?: PublicListingsQueryParams
  ): Promise<PublicListingsResponse> => {
    const page = params?.page ?? 1;
    const pageLimit = params?.pageLimit ?? 9;
    const search = params?.search?.trim();
    const categorySlug = params?.categorySlug?.trim();
    const cityFilter = params?.city?.trim();
    const minRating = params?.minRating ?? 0;
    const featuredOnly = Boolean(params?.featuredOnly);
    const sortBy = params?.sortBy ?? "newest";

    const emptyResponse: PublicListingsResponse = {
      data: [],
      total: 0,
      page,
      pageLimit,
      totalPages: 0,
    };

    let resolvedCategoryId: string | null = null;
    if (categorySlug) {
      const { data: catData, error: catError } = await supabase
        .from(SUPABASE_CONSTANTS.DB_TABLES.CATEGORIES)
        .select("id")
        .eq("slug", categorySlug)
        .eq("status", CategoryStatus.ACTIVE)
        .maybeSingle();

      if (catError) throw new Error(catError.message);
      if (!catData) return emptyResponse;
      resolvedCategoryId = catData.id;
    }

    let resolvedCityIds: string[] | null = null;
    if (cityFilter) {
      const cleanCity = cityFilter.replace(/[,()]/g, "").trim();
      if (cleanCity) {
        const { data: cityRows, error: cityError } = await supabase
          .from(SUPABASE_CONSTANTS.DB_TABLES.CITIES)
          .select("id")
          .eq("status", LocationStatus.ACTIVE)
          .or(`slug.eq.${cleanCity.toLowerCase()},name.ilike.%${cleanCity}%`);

        if (cityError) throw new Error(cityError.message);
        if (!cityRows || cityRows.length === 0) return emptyResponse;
        resolvedCityIds = cityRows.map((c) => c.id);
      }
    }

    const from = (page - 1) * pageLimit;
    const to = from + pageLimit - 1;

    let query = supabase
      .from(SUPABASE_CONSTANTS.DB_TABLES.LISTINGS)
      .select(LISTING_WITH_RELATIONS_SELECT, { count: "exact" })
      .eq("approval_status", ListingApprovalStatus.APPROVED)
      .eq("status", ListingStatus.ACTIVE)
      .gt("plan_expires_at", new Date().toISOString());

    if (resolvedCategoryId) {
      query = query.eq("category_id", resolvedCategoryId);
    }

    if (resolvedCityIds && resolvedCityIds.length > 0) {
      query = query.in("city_id", resolvedCityIds);
    }

    if (minRating > 0) {
      query = query.gte("rating", minRating);
    }

    if (featuredOnly) {
      query = query.in("plan_tier", [
        ListingPlanTier.FEATURED,
        ListingPlanTier.FEATURED_PRO,
      ]);
    }

    if (search) {
      const cleanSearch = search.replace(/[,()]/g, "").trim();
      if (cleanSearch) {
        const searchLower = cleanSearch.toLowerCase();
        const nowIso = new Date().toISOString();

        const [
          { data: matchedCategories, error: catSearchError },
          { data: matchedServices, error: serviceSearchError },
          { data: tagRows, error: tagSearchError },
        ] = await Promise.all([
          supabase
            .from(SUPABASE_CONSTANTS.DB_TABLES.CATEGORIES)
            .select("id")
            .eq("status", CategoryStatus.ACTIVE)
            .ilike("name", `%${cleanSearch}%`),
          supabase
            .from(SUPABASE_CONSTANTS.DB_TABLES.LISTING_SERVICES_PRODUCTS)
            .select("listing_id")
            .eq("status", ListingStatus.ACTIVE)
            .or(
              `name.ilike.%${cleanSearch}%,category.ilike.%${cleanSearch}%,description.ilike.%${cleanSearch}%`
            ),
          supabase
            .from(SUPABASE_CONSTANTS.DB_TABLES.LISTINGS)
            .select("id, tags")
            .eq("approval_status", ListingApprovalStatus.APPROVED)
            .eq("status", ListingStatus.ACTIVE)
            .gt("plan_expires_at", nowIso),
        ]);

        if (catSearchError) throw new Error(catSearchError.message);
        if (serviceSearchError) throw new Error(serviceSearchError.message);
        if (tagSearchError) throw new Error(tagSearchError.message);

        const matchedCategoryIds = (matchedCategories ?? []).map((c) => c.id);
        const matchedListingIds = new Set<string>();

        for (const service of matchedServices ?? []) {
          if (service.listing_id) matchedListingIds.add(service.listing_id);
        }

        for (const row of tagRows ?? []) {
          const tags = Array.isArray(row.tags) ? row.tags : [];
          if (
            tags.some(
              (tag) =>
                typeof tag === "string" &&
                tag.toLowerCase().includes(searchLower)
            )
          ) {
            matchedListingIds.add(row.id);
          }
        }

        const orFilters = [
          `name.ilike.%${cleanSearch}%`,
          `short_description.ilike.%${cleanSearch}%`,
          `full_description.ilike.%${cleanSearch}%`,
          `address.ilike.%${cleanSearch}%`,
          `meta_keywords.ilike.%${cleanSearch}%`,
        ];

        if (matchedCategoryIds.length > 0) {
          orFilters.push(`category_id.in.(${matchedCategoryIds.join(",")})`);
        }

        if (matchedListingIds.size > 0) {
          orFilters.push(
            `id.in.(${Array.from(matchedListingIds).join(",")})`
          );
        }

        query = query.or(orFilters.join(","));
      }
    }

    switch (sortBy) {
      case "featured":
        query = query
          .order("plan_tier", { ascending: false })
          .order("created_at", { ascending: false });
        break;
      case "rating":
        query = query
          .order("rating", { ascending: false })
          .order("reviews_count", { ascending: false })
          .order("created_at", { ascending: false });
        break;
      case "reviews":
        query = query
          .order("reviews_count", { ascending: false })
          .order("rating", { ascending: false })
          .order("created_at", { ascending: false });
        break;
      case "views":
        query = query
          .order("views", { ascending: false })
          .order("created_at", { ascending: false });
        break;
      case "newest":
      default:
        query = query.order("created_at", { ascending: false });
        break;
    }

    const { data, count, error } = await query.range(from, to);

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

  // Fetch single live public listing by slug
  getPublicListingBySlug: async (
    slug: string
  ): Promise<ListingWithRelations | null> => {
    const normalizedSlug = decodeURIComponent(slug)
      .toLowerCase()
      .trim()
      .replace(/\s+/g, "-");

    if (!normalizedSlug) return null;

    const { data, error } = await supabase
      .from(SUPABASE_CONSTANTS.DB_TABLES.LISTINGS)
      .select(LISTING_WITH_RELATIONS_SELECT)
      .eq("approval_status", ListingApprovalStatus.APPROVED)
      .eq("status", ListingStatus.ACTIVE)
      .gt("plan_expires_at", new Date().toISOString())
      .eq("slug", normalizedSlug)
      .maybeSingle();

    if (error) throw new Error(error.message);
    return (data as ListingWithRelations | null) ?? null;
  },

  // Fetch similar live listings (prioritizing same category, filling up to limit)
  getSimilarPublicListings: async (
    listingId: string,
    categoryId?: string | null,
    limit = 4
  ): Promise<ListingWithRelations[]> => {
    const nowIso = new Date().toISOString();
    let sameCategory: ListingWithRelations[] = [];

    if (categoryId) {
      const { data: sameData, error: sameError } = await supabase
        .from(SUPABASE_CONSTANTS.DB_TABLES.LISTINGS)
        .select(LISTING_WITH_RELATIONS_SELECT)
        .eq("approval_status", ListingApprovalStatus.APPROVED)
        .eq("status", ListingStatus.ACTIVE)
        .gt("plan_expires_at", nowIso)
        .eq("category_id", categoryId)
        .neq("id", listingId)
        .order("created_at", { ascending: false })
        .limit(limit);

      if (sameError) throw new Error(sameError.message);
      sameCategory = (sameData as ListingWithRelations[]) ?? [];
    }

    if (sameCategory.length >= limit) {
      return sameCategory.slice(0, limit);
    }

    const { data: fallbackData, error: fallbackError } = await supabase
      .from(SUPABASE_CONSTANTS.DB_TABLES.LISTINGS)
      .select(LISTING_WITH_RELATIONS_SELECT)
      .eq("approval_status", ListingApprovalStatus.APPROVED)
      .eq("status", ListingStatus.ACTIVE)
      .gt("plan_expires_at", nowIso)
      .neq("id", listingId)
      .order("created_at", { ascending: false })
      .limit(limit + sameCategory.length);

    if (fallbackError) throw new Error(fallbackError.message);

    const seenIds = new Set(sameCategory.map((item) => item.id));
    const extras = ((fallbackData as ListingWithRelations[]) ?? []).filter(
      (item) => !seenIds.has(item.id)
    );

    return [...sameCategory, ...extras].slice(0, limit);
  },

  // Increment public listing views via SECURITY DEFINER RPC
  incrementViews: async (listingId: string): Promise<void> => {
    const { error } = await supabase.rpc("increment_listing_views", {
      p_listing_id: listingId,
    });

    if (error) throw new Error(error.message);
  },
};

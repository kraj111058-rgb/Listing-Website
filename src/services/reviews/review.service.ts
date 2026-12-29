import { supabase, SUPABASE_CONSTANTS } from "@/lib/supabase";
import type {
  CreateListingReviewPayload,
  ListingReviewData,
  ListingReviewsResponse,
  ListingReviewWithRelations,
  MyGivenReviewsQueryParams,
  MyGivenReviewStats,
  ReceivedReviewsQueryParams,
  ReceivedReviewStats,
  ReviewerProfile,
  UpdateListingReviewPayload,
} from "./review.types";

const RECEIVED_REVIEW_SELECT = `
  *,
  listing:listing_id!inner (
    *,
    category:category_id (*),
    city:city_id (*)
  )
`;

const GIVEN_REVIEW_SELECT = `
  *,
  listing:listing_id (
    *,
    category:category_id (*),
    city:city_id (*)
  )
`;

export const reviewService = {
  // Public: Fetch all reviews for a listing (safe RPC returning only reviewer name & avatar_url)
  getPublicListingReviews: async (
    listingId: string
  ): Promise<ListingReviewWithRelations[]> => {
    const { data, error } = await supabase.rpc("get_public_listing_reviews", {
      p_listing_id: listingId,
    });

    if (error) throw new Error(error.message);
    return (data as ListingReviewWithRelations[]) ?? [];
  },

  // Owner Dashboard: Fetch paginated reviews received on owner's listings
  getReceivedReviews: async (
    ownerId: string,
    params?: ReceivedReviewsQueryParams
  ): Promise<ListingReviewsResponse> => {
    const page = params?.page ?? 1;
    const pageLimit = params?.pageLimit ?? 10;
    const listingId = params?.listingId;

    const from = (page - 1) * pageLimit;
    const to = from + pageLimit - 1;

    let query = supabase
      .from(SUPABASE_CONSTANTS.DB_TABLES.LISTING_REVIEWS)
      .select(RECEIVED_REVIEW_SELECT, { count: "exact" })
      .eq("listing.user_id", ownerId);

    if (listingId && listingId !== "all") {
      query = query.eq("listing_id", listingId);
    }

    const { data, count, error } = await query
      .order("created_at", { ascending: false })
      .range(from, to);

    if (error) throw new Error(error.message);

    const rows = (data as ListingReviewWithRelations[]) ?? [];
    let reviews = rows;

    if (rows.length > 0) {
      const userIds = Array.from(new Set(rows.map((row) => row.user_id)));
      const { data: profiles, error: profileError } = await supabase.rpc(
        "get_reviewer_profiles",
        { p_user_ids: userIds }
      );

      if (profileError) throw new Error(profileError.message);

      const profileMap = new Map(
        ((profiles as ReviewerProfile[] | null) ?? []).map((profile) => [
          profile.id,
          {
            name: profile.name ?? "",
            avatar_url: profile.avatar_url,
          },
        ])
      );

      reviews = rows.map((row) => ({
        ...row,
        reviewer: profileMap.get(row.user_id) ?? null,
      }));
    }

    const total = count ?? 0;
    const totalPages = Math.ceil(total / pageLimit);

    return {
      data: reviews,
      total,
      page,
      pageLimit,
      totalPages,
    };
  },

  // Owner Dashboard: Fetch overall stats across all received reviews
  getReceivedReviewStats: async (
    ownerId: string,
    listingId?: string
  ): Promise<ReceivedReviewStats> => {
    let query = supabase
      .from(SUPABASE_CONSTANTS.DB_TABLES.LISTING_REVIEWS)
      .select("rating, listing:listing_id!inner (user_id)")
      .eq("listing.user_id", ownerId);

    if (listingId && listingId !== "all") {
      query = query.eq("listing_id", listingId);
    }

    const { data, error } = await query;

    if (error) throw new Error(error.message);

    const rows = (data as Pick<ListingReviewData, "rating">[] | null) ?? [];
    const totalReviews = rows.length;
    const avgRating =
      totalReviews > 0
        ? Number(
            (
              rows.reduce((acc, row) => acc + Number(row.rating), 0) /
              totalReviews
            ).toFixed(1)
          )
        : 0;
    const fiveStarCount = rows.filter(
      (row) => Number(row.rating) === 5
    ).length;

    return {
      totalReviews,
      avgRating,
      fiveStarCount,
    };
  },

  // User Dashboard: Fetch paginated reviews written by the current user
  getMyGivenReviews: async (
    userId: string,
    params?: MyGivenReviewsQueryParams
  ): Promise<ListingReviewsResponse> => {
    const page = params?.page ?? 1;
    const pageLimit = params?.pageLimit ?? 10;
    const search = params?.search?.trim();

    const from = (page - 1) * pageLimit;
    const to = from + pageLimit - 1;

    let query = supabase
      .from(SUPABASE_CONSTANTS.DB_TABLES.LISTING_REVIEWS)
      .select(GIVEN_REVIEW_SELECT, { count: "exact" })
      .eq("user_id", userId);

    if (search) {
      const cleanSearch = search.replace(/[,()]/g, "").trim();
      if (cleanSearch) {
        query = query.or(`comment.ilike.%${cleanSearch}%`);
      }
    }

    const { data, count, error } = await query
      .order("created_at", { ascending: false })
      .range(from, to);

    if (error) throw new Error(error.message);

    const total = count ?? 0;
    const totalPages = Math.ceil(total / pageLimit);

    return {
      data: (data as ListingReviewWithRelations[]) ?? [],
      total,
      page,
      pageLimit,
      totalPages,
    };
  },

  // User Dashboard: Fetch overall stats across all reviews written by the user
  getMyGivenReviewStats: async (
    userId: string
  ): Promise<MyGivenReviewStats> => {
    const { data, error } = await supabase
      .from(SUPABASE_CONSTANTS.DB_TABLES.LISTING_REVIEWS)
      .select("rating")
      .eq("user_id", userId);

    if (error) throw new Error(error.message);

    const rows = (data as Pick<ListingReviewData, "rating">[] | null) ?? [];
    const totalReviews = rows.length;
    const avgRating =
      totalReviews > 0
        ? (
            rows.reduce((acc, row) => acc + Number(row.rating), 0) /
            totalReviews
          ).toFixed(1)
        : "0";
    const fiveStarCount = rows.filter(
      (row) => Number(row.rating) === 5
    ).length;

    return {
      totalReviews,
      avgRating,
      fiveStarCount,
    };
  },

  // Authenticated User: Create a new review
  createReview: async (
    payload: CreateListingReviewPayload
  ): Promise<ListingReviewData> => {
    const { data, error } = await supabase
      .from(SUPABASE_CONSTANTS.DB_TABLES.LISTING_REVIEWS)
      .insert(payload)
      .select()
      .single();

    if (error) throw new Error(error.message);
    return data as ListingReviewData;
  },

  // Authenticated User: Update own review
  updateReview: async ({
    id,
    user_id,
    rating,
    comment,
  }: UpdateListingReviewPayload): Promise<ListingReviewData> => {
    const { data, error } = await supabase
      .from(SUPABASE_CONSTANTS.DB_TABLES.LISTING_REVIEWS)
      .update({ rating, comment })
      .eq("id", id)
      .eq("user_id", user_id)
      .select()
      .single();

    if (error) throw new Error(error.message);
    return data as ListingReviewData;
  },

  // Authenticated User: Delete own review
  deleteReview: async (id: string): Promise<void> => {
    const { error } = await supabase
      .from(SUPABASE_CONSTANTS.DB_TABLES.LISTING_REVIEWS)
      .delete()
      .eq("id", id);

    if (error) throw new Error(error.message);
  },
};

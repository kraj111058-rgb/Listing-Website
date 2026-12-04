import { supabase, SUPABASE_CONSTANTS } from "@/lib/supabase";
import type {
  CreateListingReviewPayload,
  ListingReviewData,
  ListingReviewsResponse,
  ListingReviewWithRelations,
  MyGivenReviewsQueryParams,
  ReceivedReviewsQueryParams,
  UpdateListingReviewPayload,
} from "./review.types";

const PUBLIC_REVIEW_SELECT = `
  *,
  reviewer:user_id (*)
`;

const RECEIVED_REVIEW_SELECT = `
  *,
  reviewer:user_id (*),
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
  // Public: Fetch all reviews for a listing
  getPublicListingReviews: async (
    listingId: string
  ): Promise<ListingReviewWithRelations[]> => {
    const { data, error } = await supabase
      .from(SUPABASE_CONSTANTS.DB_TABLES.LISTING_REVIEWS)
      .select(PUBLIC_REVIEW_SELECT)
      .eq("listing_id", listingId)
      .order("created_at", { ascending: false });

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

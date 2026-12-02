import { ListingStatus } from "@/enums";
import { supabase, SUPABASE_CONSTANTS } from "@/lib/supabase";
import type {
  CreateServiceProductPayload,
  ListingServiceProductData,
  ListingServicesSummaryResponse,
  MyServiceProductsQueryParams,
  MyServiceProductsResponse,
  ToggleServiceProductStatusPayload,
  UpdateServiceProductPayload,
} from "./service-product.types";

export const serviceProductService = {
  // Fetch owner's services & products for a specific listing with pagination, search & filters
  getMyListingServices: async (
    listingId: string,
    params?: MyServiceProductsQueryParams
  ): Promise<MyServiceProductsResponse> => {
    const page = params?.page ?? 1;
    const pageLimit = params?.pageLimit ?? 10;
    const search = params?.search?.trim();
    const category = params?.category;
    const status = params?.status;

    const from = (page - 1) * pageLimit;
    const to = from + pageLimit - 1;

    let query = supabase
      .from(SUPABASE_CONSTANTS.DB_TABLES.LISTING_SERVICES_PRODUCTS)
      .select("*", { count: "exact" })
      .eq("listing_id", listingId);

    if (category && category !== "All") {
      query = query.eq("category", category);
    }

    if (status && status !== "All") {
      query = query.eq("status", status);
    }

    if (search) {
      const cleanSearch = search.replace(/[,()]/g, "").trim();
      if (cleanSearch) {
        query = query.or(
          `name.ilike.%${cleanSearch}%,category.ilike.%${cleanSearch}%,description.ilike.%${cleanSearch}%`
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
      data: (data as ListingServiceProductData[]) || [],
      total,
      page,
      pageLimit,
      totalPages,
    };
  },

  // Fetch accurate total count (for plan services_limit check) & distinct categories for a listing
  getMyListingServicesSummary: async (
    listingId: string
  ): Promise<ListingServicesSummaryResponse> => {
    const { data, count, error } = await supabase
      .from(SUPABASE_CONSTANTS.DB_TABLES.LISTING_SERVICES_PRODUCTS)
      .select("category", { count: "exact" })
      .eq("listing_id", listingId);

    if (error) throw new Error(error.message);

    const categorySet = new Set<string>();
    for (const row of data || []) {
      if (row.category) categorySet.add(row.category);
    }

    return {
      totalCount: count ?? 0,
      categories: Array.from(categorySet).sort((a, b) => a.localeCompare(b)),
    };
  },

  // Fetch Active services & products for public listing details
  getPublicListingServices: async (
    listingId: string
  ): Promise<ListingServiceProductData[]> => {
    const { data, error } = await supabase
      .from(SUPABASE_CONSTANTS.DB_TABLES.LISTING_SERVICES_PRODUCTS)
      .select("*")
      .eq("listing_id", listingId)
      .eq("status", ListingStatus.ACTIVE)
      .order("popular", { ascending: false })
      .order("created_at", { ascending: false });

    if (error) throw new Error(error.message);

    return (data as ListingServiceProductData[]) || [];
  },

  // Create new offering (user_id auto-populated by DB DEFAULT auth.uid())
  createListingService: async (
    payload: CreateServiceProductPayload
  ): Promise<ListingServiceProductData> => {
    const { data, error } = await supabase
      .from(SUPABASE_CONSTANTS.DB_TABLES.LISTING_SERVICES_PRODUCTS)
      .insert({
        ...payload,
        status: payload.status ?? ListingStatus.ACTIVE,
        popular: Boolean(payload.popular),
      })
      .select()
      .single();

    if (error) throw new Error(error.message);

    return data as ListingServiceProductData;
  },

  // Update offering details
  updateListingService: async (
    payload: UpdateServiceProductPayload
  ): Promise<ListingServiceProductData> => {
    const { id, ...updateData } = payload;
    const { data, error } = await supabase
      .from(SUPABASE_CONSTANTS.DB_TABLES.LISTING_SERVICES_PRODUCTS)
      .update({
        ...updateData,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select()
      .single();

    if (error) throw new Error(error.message);

    return data as ListingServiceProductData;
  },

  // Toggle Active/Inactive visibility
  toggleListingServiceStatus: async (
    payload: ToggleServiceProductStatusPayload
  ): Promise<ListingServiceProductData> => {
    const { id, status } = payload;
    const { data, error } = await supabase
      .from(SUPABASE_CONSTANTS.DB_TABLES.LISTING_SERVICES_PRODUCTS)
      .update({
        status,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select()
      .single();

    if (error) throw new Error(error.message);

    return data as ListingServiceProductData;
  },

  // Delete offering
  deleteListingService: async (id: string): Promise<void> => {
    const { error } = await supabase
      .from(SUPABASE_CONSTANTS.DB_TABLES.LISTING_SERVICES_PRODUCTS)
      .delete()
      .eq("id", id);

    if (error) throw new Error(error.message);
  },
};

import { ListingApprovalStatus, ListingStatus } from "@/enums";
import { supabase, SUPABASE_CONSTANTS } from "@/lib/supabase";
import type {
  CreateFaqPayload,
  ListingFaqData,
  ListingFaqWithListing,
  MyFaqsQueryParams,
  MyFaqsResponse,
  ToggleFaqStatusPayload,
  UpdateFaqPayload,
} from "./faq.types";

const FAQ_WITH_LISTING_SELECT = `
  *,
  listing:listing_id (
    *,
    category:category_id (*),
    state:state_id (*),
    city:city_id (*),
    plan:plan_id (*)
  )
`;

export const faqService = {
  // Fetch owner's FAQs with pagination, search, and filters
  getMyFaqs: async (
    userId: string,
    params?: MyFaqsQueryParams
  ): Promise<MyFaqsResponse> => {
    const page = params?.page ?? 1;
    const pageLimit = params?.pageLimit ?? 10;
    const search = params?.search?.trim();
    const approvalStatus = params?.approvalStatus;
    const listingId = params?.listingId;

    const from = (page - 1) * pageLimit;
    const to = from + pageLimit - 1;

    let query = supabase
      .from(SUPABASE_CONSTANTS.DB_TABLES.LISTING_FAQS)
      .select(FAQ_WITH_LISTING_SELECT, { count: "exact" })
      .eq("user_id", userId);

    if (approvalStatus && approvalStatus !== "All") {
      query = query.eq("approval_status", approvalStatus);
    }

    if (listingId && listingId !== "All") {
      query = query.eq("listing_id", listingId);
    }

    if (search) {
      const cleanSearch = search.replace(/[,()]/g, "").trim();
      if (cleanSearch) {
        query = query.or(
          `question.ilike.%${cleanSearch}%,answer.ilike.%${cleanSearch}%`
        );
      }
    }

    query = query.order("created_at", { ascending: false }).range(from, to);

    const { data, count, error } = await query;

    if (error) throw new Error(error.message);

    const total = count ?? 0;
    const totalPages = Math.ceil(total / pageLimit);

    return {
      data: (data as unknown as ListingFaqWithListing[]) || [],
      total,
      page,
      pageLimit,
      totalPages,
    };
  },

  // Fetch only Approved & Active FAQs for a public listing
  getPublicListingFaqs: async (
    listingId: string
  ): Promise<ListingFaqData[]> => {
    const { data, error } = await supabase
      .from(SUPABASE_CONSTANTS.DB_TABLES.LISTING_FAQS)
      .select("*")
      .eq("listing_id", listingId)
      .eq("approval_status", ListingApprovalStatus.APPROVED)
      .eq("status", ListingStatus.ACTIVE)
      .order("created_at", { ascending: false });

    if (error) throw new Error(error.message);

    return (data as ListingFaqData[]) || [];
  },

  // Create FAQ for an approved listing
  createFaq: async (payload: CreateFaqPayload): Promise<ListingFaqData> => {
    const { data, error } = await supabase
      .from(SUPABASE_CONSTANTS.DB_TABLES.LISTING_FAQS)
      .insert({
        ...payload,
        status: payload.status ?? ListingStatus.ACTIVE,
        approval_status: ListingApprovalStatus.PENDING,
      })
      .select()
      .single();

    if (error) throw new Error(error.message);

    return data as unknown as ListingFaqData;
  },

  // Update question, answer, and status (resets approval_status to Pending for admin re-review)
  updateFaq: async (payload: UpdateFaqPayload): Promise<ListingFaqData> => {
    const { id, ...updateData } = payload;
    const { data, error } = await supabase
      .from(SUPABASE_CONSTANTS.DB_TABLES.LISTING_FAQS)
      .update({
        ...updateData,
        approval_status: ListingApprovalStatus.PENDING,
        rejection_reason: null,
        approved_at: null,
        rejected_at: null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select()
      .single();

    if (error) {
      console.error("Error updating FAQ:", error);
      throw new Error(error.message || "Failed to update FAQ.");
    }

    return data as unknown as ListingFaqData;
  },

  // Toggle active/inactive status (for approved FAQs)
  toggleFaqStatus: async (
    payload: ToggleFaqStatusPayload
  ): Promise<ListingFaqData> => {
    const { id, ...updateData } = payload;
    const { data, error } = await supabase
      .from(SUPABASE_CONSTANTS.DB_TABLES.LISTING_FAQS)
      .update({
        ...updateData,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select()
      .single();

    if (error) throw new Error(error.message);

    return data as unknown as ListingFaqData;
  },

  // Delete FAQ
  deleteFaq: async (id: string): Promise<void> => {
    const { error } = await supabase
      .from(SUPABASE_CONSTANTS.DB_TABLES.LISTING_FAQS)
      .delete()
      .eq("id", id);

    if (error) throw new Error(error.message);
  },
};

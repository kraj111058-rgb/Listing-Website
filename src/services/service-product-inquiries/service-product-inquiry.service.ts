import { supabase, SUPABASE_CONSTANTS } from "@/lib/supabase";
import type {
  MyServiceProductInquiriesQueryParams,
  MyServiceProductInquiriesResponse,
  ServiceProductInquiryWithRelations,
  SubmitServiceProductInquiryPayload,
  UpdateServiceProductInquiryStatusPayload,
} from "./service-product-inquiry.types";

const INQUIRY_WITH_RELATIONS_SELECT = `
  *,
  listing:listing_id (
    *,
    category:category_id (*),
    city:city_id (*)
  ),
  service_item:service_id (*)
`;

export const serviceProductInquiryService = {
  // Public: Submit a new service/product or general listing inquiry
  submitInquiry: async (
    payload: SubmitServiceProductInquiryPayload
  ): Promise<void> => {
    const { error } = await supabase
      .from(SUPABASE_CONSTANTS.DB_TABLES.SERVICE_PRODUCT_INQUIRIES)
      .insert({
        ...payload,
        service_id: payload.service_id ?? null,
      });

    if (error) throw new Error(error.message);
  },

  // Owner: Fetch inquiries for owner's listings with server-side pagination, search & status filter
  getMyInquiries: async (
    ownerId: string,
    params?: MyServiceProductInquiriesQueryParams
  ): Promise<MyServiceProductInquiriesResponse> => {
    const page = params?.page ?? 1;
    const pageLimit = params?.pageLimit ?? 10;
    const search = params?.search?.trim();
    const status = params?.status;

    const from = (page - 1) * pageLimit;
    const to = from + pageLimit - 1;

    let query = supabase
      .from(SUPABASE_CONSTANTS.DB_TABLES.SERVICE_PRODUCT_INQUIRIES)
      .select(INQUIRY_WITH_RELATIONS_SELECT, { count: "exact" })
      .eq("owner_id", ownerId);

    if (status && status !== "All") {
      query = query.eq("status", status);
    }

    if (search) {
      const cleanSearch = search.replace(/[,()]/g, "").trim();
      if (cleanSearch) {
        query = query.or(
          `full_name.ilike.%${cleanSearch}%,phone.ilike.%${cleanSearch}%,email.ilike.%${cleanSearch}%,service.ilike.%${cleanSearch}%,message.ilike.%${cleanSearch}%`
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
      data: (data as ServiceProductInquiryWithRelations[]) ?? [],
      total,
      page,
      pageLimit,
      totalPages,
    };
  },

  // Owner: Update inquiry status (Pending / Resolved / Rejected)
  updateInquiryStatus: async ({
    id,
    status,
  }: UpdateServiceProductInquiryStatusPayload): Promise<void> => {
    const { error } = await supabase
      .from(SUPABASE_CONSTANTS.DB_TABLES.SERVICE_PRODUCT_INQUIRIES)
      .update({ status })
      .eq("id", id);

    if (error) throw new Error(error.message);
  },

  // Owner: Delete inquiry
  deleteInquiry: async (id: string): Promise<void> => {
    const { error } = await supabase
      .from(SUPABASE_CONSTANTS.DB_TABLES.SERVICE_PRODUCT_INQUIRIES)
      .delete()
      .eq("id", id);

    if (error) throw new Error(error.message);
  },
};

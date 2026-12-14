import { supabase, SUPABASE_CONSTANTS } from "@/lib/supabase";
import type {
  LatestRejectedPaymentData,
  MyPaymentsQueryParams,
  MyPaymentsResponse,
  PaymentData,
  PaymentWithRelations,
  SubmitPaymentPayload,
} from "./payment.types";

const PAYMENT_WITH_RELATIONS_SELECT = `
  *,
  listing:listing_id (
    *,
    category:category_id (*),
    city:city_id (*)
  ),
  plan:plan_id (*),
  user:user_id (*)
`;

export const paymentService = {
  // Owner: Submit custom UPI payment proof (UTR + optional screenshot)
  submitPayment: async (payload: SubmitPaymentPayload): Promise<PaymentData> => {
    const { data, error } = await supabase
      .from(SUPABASE_CONSTANTS.DB_TABLES.PAYMENTS)
      .insert({
        ...payload,
        payment_screenshot: payload.payment_screenshot ?? null,
      })
      .select()
      .single();

    if (error) throw paymentService.formatPaymentError(error);

    return data as PaymentData;
  },

  // Owner: Fetch own payment history with pagination & status filter
  getMyPayments: async (
    userId: string,
    params?: MyPaymentsQueryParams
  ): Promise<MyPaymentsResponse> => {
    const page = params?.page ?? 1;
    const pageLimit = params?.pageLimit ?? 10;
    const status = params?.status;

    const from = (page - 1) * pageLimit;
    const to = from + pageLimit - 1;

    let query = supabase
      .from(SUPABASE_CONSTANTS.DB_TABLES.PAYMENTS)
      .select(PAYMENT_WITH_RELATIONS_SELECT, { count: "exact" })
      .eq("user_id", userId);

    if (status && status !== "All") {
      query = query.eq("status", status);
    }

    const { data, count, error } = await query
      .order("created_at", { ascending: false })
      .range(from, to);

    if (error) throw new Error(error.message);

    const total = count ?? 0;
    const totalPages = Math.ceil(total / pageLimit);

    return {
      data: (data as PaymentWithRelations[]) ?? [],
      total,
      page,
      pageLimit,
      totalPages,
    };
  },

  // Owner: Fetch latest rejected payment for a listing (to show rejection reason)
  getLatestRejectedPayment: async (listingId: string): Promise<LatestRejectedPaymentData> => {
    const { data, error } = await supabase
      .from(SUPABASE_CONSTANTS.DB_TABLES.PAYMENTS)
      .select("id, transaction_id, rejection_reason, rejected_at")
      .eq("listing_id", listingId)
      .eq("status", "Rejected")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error) throw new Error(error.message);

    return data as LatestRejectedPaymentData;
  },

  // Helper to handle duplicate payment unique constraint errors cleanly
  formatPaymentError: (error: {
    code?: string;
    message: string;
    details?: string | null;
  }): Error => {
    if (error.code === "23505") {
      const raw = `${error.message} ${error.details || ""}`.toLowerCase();
      if (raw.includes("uq_payments_transaction_id")) {
        return new Error(
          "This UTR / Transaction ID has already been submitted. Please enter a unique UTR number."
        );
      }
      if (raw.includes("uq_payments_one_pending_per_listing")) {
        return new Error(
          "A payment verification is already pending for this listing."
        );
      }
    }
    return new Error(error.message);
  },
};

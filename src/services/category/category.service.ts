import {
  CategorySortBy,
  CategoryStatus,
  ListingApprovalStatus,
  ListingStatus,
  SortOrder,
} from "@/enums";
import { supabase, SUPABASE_CONSTANTS } from "@/lib/supabase";
import { normalizeSlug } from "@/lib/utils";
import type { CategoryData, CategoryQueryParams, CategoryResponse } from "./category.types";

export const categoryService = {
  // 1. Get all active categories for public website (ordered by name) with live listing counts
  getActiveCategories: async (params?: CategoryQueryParams): Promise<CategoryResponse> => {
    const nowIso = new Date().toISOString();

    let query = supabase
      .from(SUPABASE_CONSTANTS.DB_TABLES.CATEGORIES)
      .select("*, listings(count)")
      .eq("status", CategoryStatus.ACTIVE)
      .eq("listings.approval_status", ListingApprovalStatus.APPROVED)
      .eq("listings.status", ListingStatus.ACTIVE)
      .gt("listings.plan_expires_at", nowIso);

    if (params?.search?.trim()) {
      const cleanSearch = params.search.replace(/[,()]/g, "").trim();
      query = query.ilike("name", `%${cleanSearch}%`);
    }

    const sortBy = params?.sortBy || CategorySortBy.NAME;
    const ascending = params?.sortOrder
      ? params.sortOrder === SortOrder.ASC
      : sortBy === CategorySortBy.NAME;

    let finalQuery = query.order(sortBy, { ascending });

    if (params?.pageLimit) {
      const page = params.page ?? 1;
      const from = (page - 1) * params.pageLimit;
      const to = from + params.pageLimit - 1;
      finalQuery = finalQuery.range(from, to);
    }

    const { data, error } = await finalQuery;

    if (error) throw new Error(error.message);
    return (data as CategoryData[]) || [];
  },

  // 2. Get single category by slug (for category detail / directory page)
  getCategoryBySlug: async (slug: string): Promise<CategoryData | null> => {
    const normalizedSlug = normalizeSlug(slug);
    if (!normalizedSlug) return null;

    const nowIso = new Date().toISOString();

    const { data, error } = await supabase
      .from(SUPABASE_CONSTANTS.DB_TABLES.CATEGORIES)
      .select("*, listings(count)")
      .eq("slug", normalizedSlug)
      .eq("status", CategoryStatus.ACTIVE)
      .eq("listings.approval_status", ListingApprovalStatus.APPROVED)
      .eq("listings.status", ListingStatus.ACTIVE)
      .gt("listings.plan_expires_at", nowIso)
      .maybeSingle();

    if (error) throw new Error(error.message);
    return (data as CategoryData | null) ?? null;
  },
};

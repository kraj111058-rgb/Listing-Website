import { ListingApprovalStatus, ListingStatus, LocationStatus } from "@/enums";
import { supabase, SUPABASE_CONSTANTS } from "@/lib/supabase";
import { normalizeSlug } from "@/lib/utils";
import type { CityData, CityResponse, StateData, StateResponse } from "./location.types";

export const locationService = {
  // 1. Get all active states (ordered by name)
  getActiveStates: async (): Promise<StateResponse> => {
    const { data, error } = await supabase
      .from(SUPABASE_CONSTANTS.DB_TABLES.STATES)
      .select("*")
      .eq("status", LocationStatus.ACTIVE)
      .order("name", { ascending: true });

    if (error) throw new Error(error.message);
    return (data as StateData[]) || [];
  },

  // 2. Get all active cities with state relation and live listing counts
  getActiveCities: async (): Promise<CityResponse> => {
    const nowIso = new Date().toISOString();

    const { data, error } = await supabase
      .from(SUPABASE_CONSTANTS.DB_TABLES.CITIES)
      .select("*, state:states!cities_state_id_fkey(*), listings(count)")
      .eq("status", LocationStatus.ACTIVE)
      .eq("listings.approval_status", ListingApprovalStatus.APPROVED)
      .eq("listings.status", ListingStatus.ACTIVE)
      .gt("listings.plan_expires_at", nowIso)
      .order("name", { ascending: true });

    if (error) throw new Error(error.message);
    return (data as CityData[]) || [];
  },

  // 3. Get active cities by state code (e.g. "GJ", "MH")
  getCitiesByStateCode: async (stateCode: string): Promise<CityResponse> => {
    const nowIso = new Date().toISOString();

    const { data, error } = await supabase
      .from(SUPABASE_CONSTANTS.DB_TABLES.CITIES)
      .select("*, state:states!cities_state_id_fkey(*), listings(count)")
      .eq("state_code", stateCode)
      .eq("status", LocationStatus.ACTIVE)
      .eq("listings.approval_status", ListingApprovalStatus.APPROVED)
      .eq("listings.status", ListingStatus.ACTIVE)
      .gt("listings.plan_expires_at", nowIso)
      .order("name", { ascending: true });

    if (error) throw new Error(error.message);
    return (data as CityData[]) || [];
  },

  // 4. Get city by slug (e.g. "rajkot", "ahmedabad")
  getCityBySlug: async (slug: string): Promise<CityData | null> => {
    const normalizedSlug = normalizeSlug(slug);
    if (!normalizedSlug) return null;

    const nowIso = new Date().toISOString();

    const { data, error } = await supabase
      .from(SUPABASE_CONSTANTS.DB_TABLES.CITIES)
      .select("*, state:states!cities_state_id_fkey(*), listings(count)")
      .eq("slug", normalizedSlug)
      .eq("status", LocationStatus.ACTIVE)
      .eq("listings.approval_status", ListingApprovalStatus.APPROVED)
      .eq("listings.status", ListingStatus.ACTIVE)
      .gt("listings.plan_expires_at", nowIso)
      .maybeSingle();

    if (error) throw new Error(error.message);
    return (data as CityData | null) ?? null;
  },
};

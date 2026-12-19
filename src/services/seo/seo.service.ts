import { supabase, SUPABASE_CONSTANTS } from "@/lib/supabase";
import type { SeoPageData } from "./seo.types";

export const seoService = {
  // Fetch static page SEO metadata by route path
  getSeoByPath: async (path: string): Promise<SeoPageData | null> => {
    const { data, error } = await supabase
      .from(SUPABASE_CONSTANTS.DB_TABLES.SEO_PAGES)
      .select("*")
      .eq("path", path)
      .maybeSingle();

    if (error) throw new Error(error.message);

    return (data as SeoPageData | null) ?? null;
  },
};

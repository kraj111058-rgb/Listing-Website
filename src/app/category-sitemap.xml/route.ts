import {
  buildUrlsetXml,
  getBaseUrl,
  SitemapUrlEntry,
  xmlResponse,
} from "@/lib/sitemap-helper";
import { categoryService } from "@/services/category";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET(request: Request) {
  const baseUrl = getBaseUrl(request);
  const now = new Date();

  let entries: SitemapUrlEntry[] = [];
  try {
    const dbCategories = await categoryService.getActiveCategories();

    entries = dbCategories.map((cat) => ({
      url: `${baseUrl}/listings?category=${encodeURIComponent(cat.slug)}`,
      lastModified: cat.updated_at ? new Date(cat.updated_at) : now,
      changeFrequency: "weekly",
      priority: 0.8,
    }));
  } catch {
    entries = [];
  }

  const xml = buildUrlsetXml(entries);
  return xmlResponse(xml);
}

import {
  buildUrlsetXml,
  getBaseUrl,
  SitemapUrlEntry,
  xmlResponse,
} from "@/lib/sitemap-helper";
import { locationService } from "@/services/location";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET(request: Request) {
  const baseUrl = getBaseUrl(request);
  const now = new Date();

  let entries: SitemapUrlEntry[] = [];
  try {
    const dbCities = await locationService.getActiveCities();

    entries = dbCities.map((city) => ({
      url: `${baseUrl}/listings?city=${encodeURIComponent(city.slug)}`,
      lastModified: city.updated_at ? new Date(city.updated_at) : now,
      changeFrequency: "weekly",
      priority: 0.8,
    }));
  } catch {
    entries = [];
  }

  const xml = buildUrlsetXml(entries);
  return xmlResponse(xml);
}

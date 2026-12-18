import type { Metadata } from "next";
import { JsonLd } from "@/components/common";
import { buildPageMetadata, buildWebSiteSchema } from "@/lib/seo";
import { 
  Hero, 
  GetDiscovered, 
  RegistrationStepsBanner, 
  BrowseCategory, 
  FeaturedListings, 
  RecentListings,
  BrowseCity, 
  GrowthCta,
  MarqueeCategories
} from "@/components/features/home";

export const metadata: Metadata = buildPageMetadata({
  title: "Free Business Listing Site in India | OneListy",
  description:
    "List your business free and find verified local businesses across India. Browse restaurants, doctors, hotels and services by city on OneListy.",
  path: "/",
});

const webSiteSchema = buildWebSiteSchema();

export default function HomePage() {
  return (
    <div className="w-full flex flex-col">
      <JsonLd data={webSiteSchema} />
      {/* 1. Hero Section */}
      <Hero />

      {/* 2. Get Discovered & Value Props Section */}
      <GetDiscovered />

      {/* 3. Mobile Number Fast Registration Banner */}
      <RegistrationStepsBanner />

      {/* 4. Browse by Category Grid */}
      <BrowseCategory />

      {/* 5. Featured Listings Section (70/30 with Popular Tags) */}
      <FeaturedListings />

      {/* 6. Recent Listings Section */}
      <RecentListings />

      {/* 7. Browse by City Section */}
      <BrowseCity />

      {/* 8. Accelerate Business Growth Banner */}
      <GrowthCta />

      {/* 9. Popular Categories & Cities Marquee */}
      <MarqueeCategories />
    </div>
  );
}
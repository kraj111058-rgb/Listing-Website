import { JsonLd } from "@/components/common";
import {
  AboutCta,
  AboutHero,
  // AboutStats,
  AboutStory,
  AboutValues,
} from "@/components/features/about";
import { buildBreadcrumbSchema, buildDynamicMetadata } from "@/lib/seo";
import type { Metadata } from "next";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  return buildDynamicMetadata("/about");
}

const breadcrumbSchema = buildBreadcrumbSchema([
  { name: "Home", path: "/" },
  { name: "About Us", path: "/about" },
]);

export default function AboutPage() {
  return (
    <div className="w-full flex flex-col">
      <JsonLd data={breadcrumbSchema} />
      {/* 1. Hero Section */}
      <AboutHero />

      {/* 2. Key Stats Bar (temporarily disabled until real metrics are ready) */}
      {/* <AboutStats /> */}

      {/* 3. Our Story Section */}
      <AboutStory />

      {/* 4. What Drives Us (Mission, Vision, Values) */}
      <AboutValues />

      {/* 5. Bottom CTA Banner */}
      <AboutCta />
    </div>
  );
}

import { JsonLd } from "@/components/common";
import {
  AboutCta,
  AboutHero,
  AboutStats,
  AboutStory,
  AboutValues,
} from "@/components/features/about";
import { buildBreadcrumbSchema, buildPageMetadata } from "@/lib/seo";
import type { Metadata } from "next";

export const metadata: Metadata = buildPageMetadata({
  title: "About OneListy – India's Business Directory",
  description:
    "OneListy helps Indian businesses get discovered online and helps customers find trusted local services in their city.",
  path: "/about",
});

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

      {/* 2. Key Stats Bar */}
      <AboutStats />

      {/* 3. Our Story Section */}
      <AboutStory />

      {/* 4. What Drives Us (Mission, Vision, Values) */}
      <AboutValues />

      {/* 5. Bottom CTA Banner */}
      <AboutCta />
    </div>
  );
}

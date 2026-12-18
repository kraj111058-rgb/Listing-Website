import { JsonLd } from "@/components/common";
import {
  AdvertiseCta,
  AdvertiseHero,
  AdvertisePackages,
  AdvertiseWhy,
} from "@/components/features/advertise";
import { buildBreadcrumbSchema, buildPageMetadata } from "@/lib/seo";
import type { Metadata } from "next";

export const metadata: Metadata = buildPageMetadata({
  title: "Advertise Your Business in India | OneListy",
  description:
    "Get featured listing placement on OneListy and reach customers searching in your city. See advertising plans and pricing.",
  path: "/advertise",
});

const breadcrumbSchema = buildBreadcrumbSchema([
  { name: "Home", path: "/" },
  { name: "Advertise", path: "/advertise" },
]);

export default function AdvertisePage() {
  return (
    <div className="w-full flex flex-col">
      <JsonLd data={breadcrumbSchema} />
      
      {/* 1. Hero Section with Metrics */}
      <AdvertiseHero />

      {/* 2. Why Advertise Features */}
      <AdvertiseWhy />

      {/* 3. 3 Pricing Packages */}
      <AdvertisePackages />

      {/* 4. Bottom CTA Banner */}
      <AdvertiseCta />
    </div>
  );
}

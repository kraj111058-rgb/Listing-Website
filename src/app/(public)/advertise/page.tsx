import { JsonLd } from "@/components/common";
import {
  AdvertiseCta,
  AdvertiseHero,
  AdvertisePackages,
  AdvertiseWhy,
} from "@/components/features/advertise";
import { buildBreadcrumbSchema, buildDynamicMetadata } from "@/lib/seo";
import type { Metadata } from "next";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  return buildDynamicMetadata("/advertise");
}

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

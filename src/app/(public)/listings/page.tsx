import type { Metadata } from "next";
import { Suspense } from "react";
import { ListingsContent } from "@/components/features/listings";

export const metadata: Metadata = {
  title: "Business Listings in India — Free Local Business Directory | OneListy",
  description:
    "Browse verified business listings in India. Find top restaurants, doctors, IT services, real estate, hotels, and local businesses across Indian cities with direct contact details.",
  keywords: [
    "business listing india",
    "business listing website",
    "local business listing india",
    "free business listing",
    "indian business directory",
    "OneListy",
  ],
  alternates: {
    canonical: "/listings",
  },
  openGraph: {
    title: "Business Listings in India — Free Local Business Directory | OneListy",
    description:
      "Browse verified business listings in India. Find top restaurants, doctors, IT services, real estate, hotels, and local businesses across Indian cities with direct contact details.",
    type: "website",
    url: "/listings",
    siteName: "OneListy",
  },
  twitter: {
    card: "summary_large_image",
    title: "Business Listings in India — Free Local Business Directory | OneListy",
    description:
      "Browse verified business listings in India. Find top restaurants, doctors, IT services, real estate, hotels, and local businesses across Indian cities with direct contact details.",
  },
};

export default function ListingsPage() {
  return (
    <Suspense fallback={null}>
      <ListingsContent />
    </Suspense>
  );
}

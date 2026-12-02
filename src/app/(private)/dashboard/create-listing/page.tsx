import type { Metadata } from "next";
import { ListingFormWizard } from "@/components/features/dashboard/listing-wizard";

export const metadata: Metadata = {
  title: "Add New Business Listing",
  description: "Add your business in 5 easy steps on IndianListingBucket.",
};

export default async function CreateListingPage({
  searchParams,
}: {
  searchParams: Promise<{ plan?: string }>;
}) {
  const { plan } = await searchParams;
  return <ListingFormWizard mode="create" initialPlanTier={plan} />;
}
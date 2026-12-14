import { ListingFormWizard } from "@/components/features/dashboard/listing-wizard";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Add New Business Listing",
  description: "Add your business in 5 easy steps on IndianListingBucket.",
};

export default async function CreateListingPage({
  searchParams,
}: {
  searchParams: Promise<{ plan?: string; pendingPayment?: string }>;
}) {
  const { plan, pendingPayment } = await searchParams;
  return (
    <ListingFormWizard
      mode="create"
      initialPlanTier={plan}
      initialPendingPaymentId={pendingPayment}
    />
  );
}
import type { Metadata } from "next";
import { DashboardLayout } from "@/components/layout/dashboard";
import { NOINDEX_ROBOTS } from "@/lib/seo";

export const metadata: Metadata = {
  title: {
    template: "%s | OneListy Portal",
    default: "Dashboard | OneListy",
  },
  description: "Manage your business listings, customer reviews, and inquiries.",
  robots: NOINDEX_ROBOTS,
};

export default function PrivateLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <DashboardLayout>{children}</DashboardLayout>;
}
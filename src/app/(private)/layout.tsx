import type { Metadata } from "next";
import { DashboardLayout } from "@/components/layout/dashboard";

export const metadata: Metadata = {
  title: {
    template: "%s | OneListy Portal",
    default: "Dashboard | OneListy",
  },
  description: "Manage your business listings, customer reviews, and inquiries.",
};

export default function PrivateLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <DashboardLayout>{children}</DashboardLayout>;
}
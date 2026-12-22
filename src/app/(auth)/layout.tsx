import type { Metadata } from "next";
import { AuthBackLink } from "@/components/features/auth";
import { NOINDEX_ROBOTS } from "@/lib/seo";

export const metadata: Metadata = {
  title: {
    template: "%s | OneListy",
    default: "Sign in, Register | OneListy",
  },
  description:
    "Sign in or create a free OneListy account to list and manage your business.",
  robots: NOINDEX_ROBOTS,
};

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#f8f9fc] flex flex-col justify-between p-4 sm:p-6 lg:p-8 relative">
      {/* Top Bar with Back Link matching screenshot */}
      <div className="w-full">
        <AuthBackLink />
      </div>

      {/* Main Centered Content */}
      <main className="flex-1 flex items-center justify-center py-4 sm:py-8">
        {children}
      </main>

      {/* Bottom spacer */}
      <div className="w-full" />
    </div>
  );
}
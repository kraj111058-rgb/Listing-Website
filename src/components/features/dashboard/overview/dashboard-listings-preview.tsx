"use client";

import { Button } from "@/components/ui/button";
import { ListingApprovalStatus, ListingStatus } from "@/enums";
import { isPlanExpired } from "@/lib/utils";
import type { ListingWithRelations } from "@/services";
import {
  ArrowRight,
  Building2,
  Edit,
  ExternalLink,
  Eye,
  PlusCircle,
  Star,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";

interface DashboardListingsPreviewProps {
  listings: ListingWithRelations[];
  totalCount?: number;
  isLoading?: boolean;
}

export function DashboardListingsPreview({
  listings,
  totalCount,
  isLoading = false,
}: DashboardListingsPreviewProps) {
  const total = totalCount ?? listings.length;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base sm:text-lg font-bold text-slate-900">
            My Registered Listings
          </h3>
          <p className="text-xs text-slate-400">
            Businesses currently attached to your account
          </p>
        </div>
        {total > 0 && (
          <Link
            href="/dashboard/my-listings"
            className="text-xs font-bold text-indigo-600 hover:text-indigo-700 flex items-center gap-1 group"
          >
            <span>View All ({total})</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        )}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-2xs">
        {isLoading ? (
          <div className="divide-y divide-slate-100">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="p-4 sm:p-5 flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3.5 min-w-0 flex-1">
                  <div className="w-14 h-14 rounded-xl bg-slate-200/70 animate-pulse shrink-0" />
                  <div className="space-y-2 flex-1 max-w-xs">
                    <div className="h-4 w-44 bg-slate-200/70 animate-pulse rounded" />
                    <div className="h-3 w-32 bg-slate-200/60 animate-pulse rounded" />
                    <div className="h-3 w-24 bg-slate-200/50 animate-pulse rounded" />
                  </div>
                </div>
                <div className="h-8 w-20 bg-slate-200/70 animate-pulse rounded-[8px] shrink-0" />
              </div>
            ))}
          </div>
        ) : listings.length === 0 ? (
          <div className="p-8 sm:p-10 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto">
              <Building2 className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h4 className="text-sm font-bold text-slate-900">
                No Business Listings Yet
              </h4>
              <p className="text-xs text-slate-500 max-w-xs mx-auto">
                Add your first business listing to showcase your profile, services, and FAQs on OneListy.
              </p>
            </div>
            <div className="pt-1">
              <Link href="/dashboard/create-listing">
                <Button
                  type="button"
                  size="sm"
                  className="h-9 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs gap-1.5 cursor-pointer"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  <span>Add New Listing</span>
                </Button>
              </Link>
            </div>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {listings.map((listing) => {
              const isApproved = listing.approval_status === ListingApprovalStatus.APPROVED;
              const isExpired = isApproved && isPlanExpired(listing.plan_expires_at);
              const isPubliclyLive = isApproved && listing.status === ListingStatus.ACTIVE && !isExpired;
              const categoryCity = [
                listing.category?.name,
                listing.city?.name,
              ].filter(Boolean).join(" • ");

              return (
                <div
                  key={listing.id}
                  className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/60 transition-colors"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <Image
                        src={listing.logo}
                        alt={listing.name}
                        width={56}
                        height={56}
                        className="w-14 h-14 rounded-xl object-cover shrink-0 border border-slate-100"
                      />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="text-sm font-bold text-slate-900 truncate">
                          {listing.name}
                        </h4>
                        <span
                          className={`px-2 py-0.5 text-xs font-bold rounded-full ${
                            listing.approval_status ===
                            ListingApprovalStatus.APPROVED
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : listing.approval_status ===
                                ListingApprovalStatus.PENDING
                              ? "bg-amber-50 text-amber-700 border border-amber-200"
                              : "bg-rose-50 text-rose-700 border border-rose-200"
                          }`}
                        >
                          {listing.approval_status}
                        </span>
                        {isExpired && (
                          <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-rose-50 text-rose-700 border border-rose-200">
                            Expired
                          </span>
                        )}
                        {isApproved &&
                          !isExpired &&
                          listing.status === ListingStatus.INACTIVE && (
                            <span className="px-2 py-0.5 text-xs font-semibold rounded-full border border-destructive/20 bg-destructive/10 text-destructive">
                              Inactive
                            </span>
                          )}
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5 truncate">
                        {categoryCity || "Business Listing"}
                      </p>
                      <div className="flex items-center gap-3 mt-1.5 text-xs text-slate-400">
                        <span className="flex items-center gap-1">
                          <Eye className="w-3.5 h-3.5" />
                          <strong className="text-slate-600">
                            {Number(listing.views ?? 0).toLocaleString()}
                          </strong>{" "}
                          views
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-1 text-amber-500 font-semibold">
                          <Star className="w-3.5 h-3.5 fill-amber-400" />
                          {Number(listing.rating ?? 0).toFixed(1)} (
                          {listing.reviews_count ?? 0})
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                    <Link href={`/dashboard/edit-listing/${listing.id}`}>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="h-8 px-3 rounded-[8px] text-xs font-semibold text-slate-700 hover:text-slate-900 border-slate-200 cursor-pointer flex items-center gap-1.5"
                      >
                        <Edit className="w-3.5 h-3.5 text-slate-500" />
                        <span>Edit</span>
                      </Button>
                    </Link>
                    {isPubliclyLive && (
                      <Link href={`/listings/${listing.slug}`} target="_blank">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="h-8 px-2.5 rounded-[8px] text-slate-500 hover:text-slate-900 cursor-pointer"
                          title="View Public Profile"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </Button>
                      </Link>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

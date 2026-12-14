"use client";

import { AppTooltip } from "@/components/common";
import { DataTable } from "@/components/common/data-table";
import { SelectWithLabel } from "@/components/common/select-with-label";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ListingApprovalStatus, ListingPlanTier, PaymentStatus } from "@/enums";
import { cn, formatDate, isPlanExpired } from "@/lib/utils";
import type { ListingWithRelations } from "@/services";
import { type ColumnDef } from "@tanstack/react-table";
import { Crown, MapPin, Rocket, Sparkles } from "lucide-react";
import Image from "next/image";
import { useMemo } from "react";

interface ListingPlansTableProps {
  listings: ListingWithRelations[];
  isLoading?: boolean;
  total?: number;
  currentPage?: number;
  pageLimit?: number;
  planFilter: string;
  onPlanFilterChange: (value: string) => void;
  onPageChange?: (page: number) => void;
  onUpgradeListing: (listing: ListingWithRelations) => void;
}

const PLAN_FILTER_OPTIONS = [
  { value: "All", label: "All Plans" },
  { value: ListingPlanTier.FREE, label: "Free Tier" },
  { value: ListingPlanTier.FEATURED, label: "Featured" },
  { value: ListingPlanTier.FEATURED_PRO, label: "Featured Pro" },
];

export function ListingPlansTable({
  listings,
  isLoading = false,
  total,
  currentPage = 1,
  pageLimit = 10,
  planFilter,
  onPlanFilterChange,
  onPageChange,
  onUpgradeListing,
}: ListingPlansTableProps) {
  const columns = useMemo<ColumnDef<ListingWithRelations>[]>(
    () => [
      // 0. Serial Number
      {
        id: "index",
        header: "No.",
        cell: ({ row }) => (
          <span className="text-xs font-semibold text-slate-500">
            {(currentPage - 1) * pageLimit + row.index + 1}
          </span>
        ),
      },

      // 1. Business Listing Details
      {
        id: "business",
        header: "Business Listing",
        cell: ({ row }) => {
          const item = row.original;
          return (
            <div className="flex items-start gap-3.5 min-w-[240px]">
              <Image
                  src={item.logo}
                  alt={item.name}
                  width={48}
                  height={48}
                  className="w-12 h-12 rounded-lg object-cover shrink-0 border border-slate-100 shadow-2xs"
                />
              <div className="min-w-0 space-y-1">
                {item.category?.name && (
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md">
                      {item.category.name}
                    </span>
                  </div>
                )}
                <h4 className="text-sm font-bold text-slate-900 truncate">
                  {item.name}
                </h4>
                {item.city?.name && (
                  <div className="flex items-center gap-1 text-xs text-slate-400 truncate max-w-xs">
                    <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                    <span className="truncate">{item.city.name}</span>
                  </div>
                )}
              </div>
            </div>
          );
        },
      },

      // 2. Current Plan
      {
        id: "plan",
        header: "Current Plan",
        cell: ({ row }) => {
          const item = row.original;
          if (item.plan_tier === ListingPlanTier.FEATURED_PRO) {
            return (
              <Badge variant="indigo" className="gap-1 font-semibold">
                <Rocket className="w-3 h-3 text-indigo-600" />
                <span>{item.plan?.name || "Featured Pro"}</span>
              </Badge>
            );
          }
          if (item.plan_tier === ListingPlanTier.FEATURED) {
            return (
              <Badge variant="amber" className="gap-1 font-semibold">
                <Crown className="w-3 h-3 text-amber-600 fill-amber-400" />
                <span>{item.plan?.name || "Featured"}</span>
              </Badge>
            );
          }
          return (
            <Badge
              variant="muted"
              className="gap-1 font-semibold text-slate-600"
            >
              <span>{item.plan?.name || "Free"}</span>
            </Badge>
          );
        },
      },

      // 3. Price & Billing
      {
        id: "price",
        header: "Price & Billing",
        cell: ({ row }) => {
          const item = row.original;
          if (!item.plan) {
            return (
              <span className="text-xs sm:text-sm font-extrabold text-slate-900">
                {item.plan_tier === ListingPlanTier.FREE ? "₹0" : "—"}
              </span>
            );
          }
          return (
            <div className="whitespace-nowrap">
              <span className="text-xs sm:text-sm font-extrabold text-slate-900">
                ₹{item.plan.price}
              </span>
              {item.plan.period && (
                <span className="text-[11px] text-slate-500 ml-1">
                  {item.plan.period}
                </span>
              )}
            </div>
          );
        },
      },

      // 4. Start Date
      {
        id: "startDate",
        header: "Start Date",
        cell: ({ row }) => {
          const item = row.original;
          if (!item.plan_started_at) {
            return (
              <span className="text-xs text-slate-400 font-medium whitespace-nowrap">
                {item.approval_status === ListingApprovalStatus.PENDING
                  ? "Pending Approval"
                  : "—"}
              </span>
            );
          }
          return (
            <span className="text-xs text-slate-600 font-medium whitespace-nowrap">
              {formatDate(item.plan_started_at)}
            </span>
          );
        },
      },

      // 5. Expiry Date
      {
        id: "expiryDate",
        header: "Expiry Date",
        cell: ({ row }) => {
          const item = row.original;
          if (!item.plan_expires_at) {
            return (
              <span className="text-xs font-medium text-slate-400 whitespace-nowrap">
                —
              </span>
            );
          }
          return (
            <span className="text-xs font-semibold text-slate-700 whitespace-nowrap">
              {formatDate(item.plan_expires_at)}
            </span>
          );
        },
      },

      // 6. Validity / Days Left
      {
        id: "validity",
        header: "Validity",
        cell: ({ row }) => {
          const item = row.original;
          if (item.approval_status === ListingApprovalStatus.PENDING) {
            return (
              <span className="text-xs font-semibold text-amber-600 whitespace-nowrap">
                Pending Review
              </span>
            );
          }
          if (item.approval_status === ListingApprovalStatus.REJECTED) {
            return (
              <span className="text-xs font-semibold text-rose-600 whitespace-nowrap">
                Rejected
              </span>
            );
          }
          if (!item.plan_expires_at) {
            return (
              <span className="text-xs font-medium text-slate-400 whitespace-nowrap">
                —
              </span>
            );
          }

          const expiresMs = new Date(item.plan_expires_at).getTime();
          const daysRemaining = Math.ceil(
            (expiresMs - Date.now()) / (1000 * 60 * 60 * 24)
          );

          if (Number.isNaN(daysRemaining) || daysRemaining <= 0) {
            return (
              <span className="text-xs font-semibold text-rose-600 whitespace-nowrap">
                Expired
              </span>
            );
          }

          if (daysRemaining <= 7) {
            return (
              <span className="text-xs font-semibold text-amber-600 whitespace-nowrap">
                {daysRemaining} {daysRemaining === 1 ? "Day" : "Days"} Left
              </span>
            );
          }

          return (
            <span className="text-xs font-medium text-slate-700 whitespace-nowrap">
              {daysRemaining} Days Left
            </span>
          );
        },
      },

      // 7. Action: "Upgrade Plan" (Free) / "Renew Plan" (Expired Paid)
      {
        id: "action",
        header: "Action",
        cell: ({ row }) => {
          const item = row.original;
          const isApproved =
            item.approval_status === ListingApprovalStatus.APPROVED;
          const isPaymentPending = item.payment_status === PaymentStatus.PENDING;
          const isPaymentIncomplete =
            item.plan_tier !== ListingPlanTier.FREE &&
            !isPaymentPending &&
            item.payment_status !== PaymentStatus.PAID;
          const isExpired =
            isApproved &&
            item.plan_tier !== ListingPlanTier.FREE &&
            isPlanExpired(item.plan_expires_at);
          const isUpgradeDisabled =
            !isApproved ||
            isPaymentPending ||
            isPaymentIncomplete ||
            (item.plan_tier !== ListingPlanTier.FREE && !isExpired);

          const disabledTitle =
            item.approval_status === ListingApprovalStatus.PENDING
              ? "Available once your listing is approved"
              : item.approval_status === ListingApprovalStatus.REJECTED
              ? "Rejected listings cannot be upgraded"
              : isPaymentPending
              ? "Payment verification pending"
              : isPaymentIncomplete
              ? "Complete payment from My Listings"
              : "Plan is active until expiration";

          const actionLabel = isPaymentPending
            ? "Payment Pending"
            : isExpired
            ? "Renew Plan"
            : "Upgrade Plan";

          return (
            <div className="flex items-center justify-end">
              <AppTooltip label={isUpgradeDisabled ? disabledTitle : ""}>
                <Button
                  size="sm"
                  disabled={isUpgradeDisabled}
                  onClick={() => onUpgradeListing(item)}
                  className={cn(
                    "h-8 px-3 rounded-[10px] text-xs font-semibold gap-1.5 transition-all cursor-pointer",
                    isUpgradeDisabled && "cursor-no-drop! pointer-events-auto!"
                  )}
                >
                  <Sparkles className="size-3.5" />
                  <span>{actionLabel}</span>
                </Button>
              </AppTooltip>
            </div>
          );
        },
      },
    ],
    [currentPage, pageLimit, onUpgradeListing]
  );

  return (
    <div className="space-y-4">
      {/* Table Header Section: Left side title only, Right side SelectWithLabel without label */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h3 className="text-lg sm:text-xl font-bold text-foreground">
          My Active Plans
        </h3>

        <div className="w-full sm:w-56">
          <SelectWithLabel
            value={planFilter}
            onValueChange={onPlanFilterChange}
            options={PLAN_FILTER_OPTIONS}
            placeholder="All Plans"
            triggerClassName="h-10!"
          />
        </div>
      </div>

      {/* TanStack DataTable */}
      <DataTable
        columns={columns}
        data={listings}
        isLoading={isLoading}
        total={total}
        currentPage={currentPage}
        pageLimit={pageLimit}
        onPageChange={onPageChange}
        emptyMessage={
          planFilter !== "All"
            ? "No listings found for the selected plan tier."
            : "No business listings found."
        }
        className="rounded-xl"
      />
    </div>
  );
}

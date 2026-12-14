"use client";

import { Loader } from "@/components/common";
import { DataTable } from "@/components/common/data-table";
import { Modal } from "@/components/common/modal";
import { PopoverMenu } from "@/components/common/popover-menu";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  ListingApprovalStatus,
  ListingPaymentStatus,
  ListingPlanTier,
  ListingStatus,
} from "@/enums";
import { isPlanExpired } from "@/lib/utils";
import { useLatestRejectedPayment, type ListingWithRelations } from "@/services";
import { type ColumnDef } from "@tanstack/react-table";
import {
  AlertCircle,
  Briefcase,
  Building2,
  CheckCircle2,
  Clock,
  CreditCard,
  Crown,
  Edit,
  ExternalLink,
  HelpCircle,
  MapPin,
  MoreVertical,
  Phone,
  Trash2,
  XCircle,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";

interface ListingActionsCellProps {
  listing: ListingWithRelations;
  onDelete: (listing: ListingWithRelations) => void;
  onCompletePayment: (listing: ListingWithRelations) => void;
}

function ListingActionsCell({
  listing,
  onDelete,
  onCompletePayment,
}: ListingActionsCellProps) {
  const [isReasonOpen, setIsReasonOpen] = useState(false);
  const [isPaymentReasonOpen, setIsPaymentReasonOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const isApproved = listing.approval_status === ListingApprovalStatus.APPROVED;
  const isRejected = listing.approval_status === ListingApprovalStatus.REJECTED;
  const isPaymentRejected = listing.payment_status ===ListingPaymentStatus.REJECTED;
  
  const { data: rejectedPayment, isLoading: isRejectedPaymentLoading } = useLatestRejectedPayment(listing.id, isPaymentReasonOpen); 

  const isExpired = isPlanExpired(listing.plan_expires_at);
  const isPubliclyLive =
    isApproved && listing.status === ListingStatus.ACTIVE && !isExpired;
  const isPaidPlan =
    listing.plan_tier === ListingPlanTier.FEATURED ||
    listing.plan_tier === ListingPlanTier.FEATURED_PRO;
  const canPayNow =
    isPaidPlan &&
    (listing.payment_status === ListingPaymentStatus.UNPAID || listing.payment_status === ListingPaymentStatus.REJECTED);
  const hasServicesAccess =
    listing.plan?.services_limit !== undefined
      ? listing.plan.services_limit > 0
      : listing.plan_tier !== ListingPlanTier.FREE;
  const canManageServices = isApproved && hasServicesAccess;

  return (
    <div className="flex items-center justify-end">
      <PopoverMenu
        open={menuOpen}
        onOpenChange={setMenuOpen}
        trigger={
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 rounded-full hover:bg-primary/10 transition-colors cursor-pointer"
          >
            <MoreVertical className="h-4 w-4" />
          </Button>
        }
        align="end"
        contentClass="w-44 p-1"
      >
        <div className="flex flex-col gap-1">
          {/* View Rejection Reason for Rejected listings */}
          {isRejected && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setMenuOpen(false);
                setIsReasonOpen(true);
              }}
              className="w-full justify-start font-semibold gap-2 h-9 px-2 hover:bg-rose-50 hover:text-rose-700 text-rose-600 transition-all text-xs cursor-pointer"
            >
              <AlertCircle className="size-4 text-rose-600" />
              <span>View Reason</span>
            </Button>
          )}

          {/* View Payment Rejection Reason */}
          {isPaymentRejected && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setMenuOpen(false);
                setIsPaymentReasonOpen(true);
              }}
              className="w-full justify-start font-semibold gap-2 h-9 px-2 hover:bg-rose-50 hover:text-rose-700 text-rose-600 transition-all text-xs cursor-pointer"
            >
              <AlertCircle className="size-4 text-rose-600" />
              <span>Payment Reason</span>
            </Button>
          )}

          {/* Complete / Retry Payment for Unpaid / Rejected Paid listings */}
          {canPayNow && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setMenuOpen(false);
                onCompletePayment(listing);
              }}
              className="w-full justify-start font-semibold gap-2 h-9 px-2 hover:bg-amber-50 hover:text-amber-700 text-amber-600 transition-all text-xs cursor-pointer"
            >
              <CreditCard className="size-4 text-amber-600" />
              <span>
                {listing.payment_status === ListingPaymentStatus.REJECTED
                  ? "Retry Payment"
                  : "Complete Payment"}
              </span>
            </Button>
          )}

          {/* Edit Listing */}
          <Link
            href={`/dashboard/edit-listing/${listing.id}`}
            onClick={() => setMenuOpen(false)}
          >
            <Button
              variant="ghost"
              size="sm"
              className="w-full justify-start font-semibold gap-2 h-9 px-2 hover:bg-primary/10 hover:text-primary transition-all text-xs cursor-pointer"
            >
              <Edit className="size-4 text-indigo-600" />
              <span>Edit Listing</span>
            </Button>
          </Link>

          {/* Manage FAQs (Approved listings only) */}
          {isApproved && (
            <Link
              href={`/dashboard/faqs?listingId=${listing.id}`}
              onClick={() => setMenuOpen(false)}
            >
              <Button
                variant="ghost"
                size="sm"
                className="w-full justify-start font-semibold gap-2 h-9 px-2 hover:bg-primary/10 hover:text-primary transition-all text-xs cursor-pointer"
              >
                <HelpCircle className="size-4 text-indigo-600" />
                <span>Manage FAQs</span>
              </Button>
            </Link>
          )}

          {/* Services & Products (Approved Featured / Featured Pro only) */}
          {canManageServices && (
            <Link
              href={`/dashboard/my-listings/${listing.id}/services-products`}
              onClick={() => setMenuOpen(false)}
            >
              <Button
                variant="ghost"
                size="sm"
                className="w-full justify-start font-semibold gap-2 h-9 px-2 hover:bg-primary/10 hover:text-primary transition-all text-xs cursor-pointer"
              >
                <Briefcase className="size-4 text-indigo-600" />
                <span>Services & Products</span>
              </Button>
            </Link>
          )}

          {/* View Public Listing (when Approved, Active & not Expired) */}
          {isPubliclyLive && (
            <Link
              href={`/listings/${listing.slug}`}
              target="_blank"
              onClick={() => setMenuOpen(false)}
            >
              <Button
                variant="ghost"
                size="sm"
                className="w-full justify-start font-semibold gap-2 h-9 px-2 hover:bg-primary/10 hover:text-primary transition-all text-xs cursor-pointer"
              >
                <ExternalLink className="size-4 text-slate-500" />
                <span>View Public</span>
              </Button>
            </Link>
          )}

          {/* Delete */}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setMenuOpen(false);
              onDelete(listing);
            }}
            className="w-full justify-start text-destructive gap-2 h-9 px-2 hover:text-destructive hover:bg-destructive/10 transition-all text-xs cursor-pointer"
          >
            <Trash2 className="size-4" />
            <span>Delete</span>
          </Button>
        </div>
      </PopoverMenu>

      {/* Rejection Reason Modal */}
      {isRejected && (
        <Modal
          open={isReasonOpen}
          onOpenChange={setIsReasonOpen}
          title="Rejection Reason"
          description={`Admin feedback for ${listing.name}`}
          maxWidth="sm:max-w-xl"
          headerIcon={<AlertCircle className="w-5 h-5 text-rose-600" />}
          footer={
            <div className="flex items-center justify-end w-full">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsReasonOpen(false)}
                className="h-9 px-4 rounded-[10px] text-xs font-semibold cursor-pointer"
              >
                Close
              </Button>
            </div>
          }
        >
          <div className="bg-rose-50/80 border border-rose-200/80 rounded-xl p-4 text-xs text-rose-900 leading-relaxed">
            <span className="font-bold block text-rose-950 mb-1">
              Reason for Rejection:
            </span>
            <p className="text-rose-800">
              {listing.rejection_reason || "No specific reason provided."}
            </p>
          </div>
        </Modal>
      )}

      {/* Payment Rejection Reason Modal */}
      {isPaymentRejected && (
        <Modal
          open={isPaymentReasonOpen}
          onOpenChange={setIsPaymentReasonOpen}
          title="Payment Rejection Reason"
          description={`Admin feedback for ${listing.name} Payment`}
          maxWidth="sm:max-w-xl"
          headerIcon={<AlertCircle className="w-5 h-5 text-rose-600" />}
          footer={
            <div className="flex items-center justify-end gap-2 w-full">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsPaymentReasonOpen(false)}
                className="h-9 px-4 rounded-[10px] text-xs font-semibold cursor-pointer"
              >
                Close
              </Button>
              {canPayNow && (
                <Button
                  type="button"
                  size="sm"
                  onClick={() => {
                    setIsPaymentReasonOpen(false);
                    onCompletePayment(listing);
                  }}
                  className="h-9 px-4 rounded-[10px] text-xs font-semibold cursor-pointer"
                >
                  Retry Payment
                </Button>
              )}
            </div>
          }
        >
          {isRejectedPaymentLoading ? (
            <div className="py-6">
              <Loader size="sm" text="Loading payment reason..." />
            </div>
          ) : (
            <div className="space-y-3">
              {rejectedPayment?.transaction_id && (
                <div className="text-xs text-slate-600">
                  Submitted UTR:{" "}
                  <span className="font-mono font-bold text-slate-900">
                    {rejectedPayment.transaction_id}
                  </span>
                </div>
              )}
              <div className="bg-rose-50/80 border border-rose-200/80 rounded-xl p-4 text-xs text-rose-900 leading-relaxed">
                <span className="font-bold block text-rose-950 mb-1">
                  Reason for Payment Rejection:
                </span>
                <p className="text-rose-800">
                  {rejectedPayment?.rejection_reason ||
                    "No specific reason provided."}
                </p>
              </div>
            </div>
          )}
        </Modal>
      )}
    </div>
  );
}

interface MyListingsTableProps {
  data: ListingWithRelations[];
  isLoading?: boolean;
  total?: number;
  currentPage?: number;
  pageLimit?: number;
  onPageChange?: (page: number) => void;
  hasActiveFilter?: boolean;
  togglingId?: string | null;
  onToggleActive: (listing: ListingWithRelations) => void;
  onDelete: (listing: ListingWithRelations) => void;
  onCompletePayment: (listing: ListingWithRelations) => void;
}

export function MyListingsTable({
  data,
  isLoading = false,
  total,
  currentPage = 1,
  pageLimit = 10,
  onPageChange,
  hasActiveFilter = false,
  togglingId,
  onToggleActive,
  onDelete,
  onCompletePayment,
}: MyListingsTableProps) {
  const columns = useMemo<ColumnDef<ListingWithRelations>[]>(
    () => [
      {
        id: "index",
        header: "No.",
        cell: ({ row }) => (
          <span className="text-xs font-semibold text-slate-500">
            {(currentPage - 1) * pageLimit + row.index + 1}
          </span>
        ),
      },
      {
        id: "business",
        header: "Business Details",
        cell: ({ row }) => {
          const listing = row.original;
          return (
            <div className="flex items-start gap-3.5 min-w-[240px]">
              {listing.logo ? (
                <Image
                  src={listing.logo}
                  alt={listing.name}
                  width={48}
                  height={48}
                  className="w-12 h-12 rounded-lg object-cover shrink-0 border border-slate-100 shadow-2xs"
                />
              ) : (
                <div className="w-12 h-12 rounded-lg bg-slate-100 border border-slate-200/70 flex items-center justify-center text-slate-400 shrink-0">
                  <Building2 className="w-5 h-5" />
                </div>
              )}
              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md">
                    {listing.category?.name}
                  </span>
                </div>
                <h4 className="text-sm font-bold text-slate-900 truncate">
                  {listing.name}
                </h4>
                <div className="flex items-center gap-1 text-xs text-slate-400 truncate max-w-xs">
                  <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                  <span className="truncate">{listing.address}</span>
                </div>
              </div>
            </div>
          );
        },
      },
      {
        id: "contact",
        header: "Contact & City",
        cell: ({ row }) => {
          const listing = row.original;
          return (
            <div className="space-y-1 min-w-[130px]">
              <div className="text-xs font-semibold text-slate-800">
                {listing.city?.name}
              </div>
              <div className="flex items-center gap-1 text-xs text-slate-500">
                <Phone className="w-3 h-3 text-slate-400 shrink-0" />
                <span>{listing.phone}</span>
              </div>
            </div>
          );
        },
      },
      {
        id: "plan",
        header: "Plan",
        cell: ({ row }) => {
          const listing = row.original;
          const isExpired =
            listing.approval_status === ListingApprovalStatus.APPROVED &&
            isPlanExpired(listing.plan_expires_at);

          return (
            <div className="flex flex-wrap items-center gap-1.5 min-w-[110px]">
              {listing.plan_tier === ListingPlanTier.FEATURED_PRO ? (
                <Badge
                  variant="secondary"
                  className="gap-1 font-semibold bg-purple-50 text-purple-700 border border-purple-200/80"
                >
                  <Crown className="w-3 h-3 text-purple-600 fill-purple-400" />
                  <span>Featured Pro</span>
                </Badge>
              ) : listing.plan_tier === ListingPlanTier.FEATURED ? (
                <Badge variant="amber" className="gap-1 font-semibold">
                  <Crown className="w-3 h-3 text-amber-600 fill-amber-400" />
                  <span>Featured</span>
                </Badge>
              ) : (
                <Badge
                  variant="muted"
                  className="gap-1 font-semibold text-slate-600"
                >
                  <span>Free</span>
                </Badge>
              )}

              {isExpired && (
                <Badge variant="rose" className="text-[10px] font-bold px-2 py-0.5">
                  Expired
                </Badge>
              )}
            </div>
          );
        },
      },
      {
        id: "servicesAndProducts",
        header: "Services & Products",
        cell: ({ row }) => {
          const listing = row.original;
          const isApproved =
            listing.approval_status === ListingApprovalStatus.APPROVED;
          const isPaidPlan =
            listing.plan?.services_limit !== undefined
              ? listing.plan.services_limit > 0
              : listing.plan_tier !== ListingPlanTier.FREE;

          if (!isPaidPlan || !isApproved) {
            return (
              <div
                className="flex items-center min-w-[130px]"
                title={
                  !isPaidPlan
                    ? "Services & Products catalog is available on Featured and Featured Pro plans"
                    : "Available once your listing is approved"
                }
              >
                <span className="text-slate-400 font-bold text-sm px-2 select-none">
                  —
                </span>
              </div>
            );
          }

          return (
            <div className="flex items-center min-w-[130px]">
              <Link
                href={`/dashboard/my-listings/${listing.id}/services-products`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-indigo-200/90 bg-indigo-50/70 hover:bg-indigo-100 hover:border-indigo-300 text-indigo-700 transition-all text-xs font-bold group cursor-pointer shadow-2xs hover:shadow-xs"
                title="Manage Services & Products"
              >
                <Briefcase className="w-3.5 h-3.5 text-indigo-600 group-hover:scale-110 transition-transform shrink-0" />
                <span>Manage</span>
              </Link>
            </div>
          );
        },
      },
      {
        id: "approval",
        header: "Approval Status",
        cell: ({ row }) => {
          const listing = row.original;
          return (
            <div className="flex items-center min-w-[110px]">
              {listing.approval_status === ListingApprovalStatus.APPROVED && (
                <Badge variant="emerald" className="gap-1 font-semibold">
                  <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                  <span>Approved</span>
                </Badge>
              )}

              {listing.approval_status === ListingApprovalStatus.PENDING && (
                <Badge variant="amber" className="gap-1 font-semibold">
                  <Clock className="w-3 h-3 text-amber-600" />
                  <span>Pending</span>
                </Badge>
              )}

              {listing.approval_status === ListingApprovalStatus.REJECTED && (
                <Badge variant="rose" className="gap-1 font-semibold">
                  <XCircle className="w-3 h-3 text-rose-600" />
                  <span>Rejected</span>
                </Badge>
              )}
            </div>
          );
        },
      },
      {
        id: "payment_status",
        header: "Payment Status",
        cell: ({ row }) => {
          const listing = row.original;
          if (listing.plan_tier === ListingPlanTier.FREE || !listing.payment_status) {
            return (
              <span className="text-slate-400 font-bold text-sm px-2 select-none">
                —
              </span>
            );
          }

          return (
            <div className="flex items-center min-w-[100px]">
              {listing.payment_status === ListingPaymentStatus.PAID && (
                <Badge variant="emerald" className="gap-1 font-semibold">
                  <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                  <span>Paid</span>
                </Badge>
              )}
              {listing.payment_status === ListingPaymentStatus.PENDING && (
                <Badge variant="amber" className="gap-1 font-semibold">
                  <Clock className="w-3 h-3 text-amber-600" />
                  <span>Pending</span>
                </Badge>
              )}
              {listing.payment_status === ListingPaymentStatus.UNPAID && (
                <Badge variant="amber" className="gap-1 font-semibold">
                  <AlertCircle className="w-3 h-3 text-amber-600" />
                  <span>Unpaid</span>
                </Badge>
              )}
              {listing.payment_status === ListingPaymentStatus.REJECTED && (
                <Badge variant="rose" className="gap-1 font-semibold">
                  <XCircle className="w-3 h-3 text-rose-600" />
                  <span>Rejected</span>
                </Badge>
              )}
            </div>
          );
        },
      },
      {
        id: "views",
        header: "Views",
        cell: ({ row }) => (
          <div className="space-y-1 min-w-[90px] text-xs">
            <div className="flex items-center gap-1 text-slate-800 font-bold">
              {(row.original.views || 0).toLocaleString()}
            </div>
          </div>
        ),
      },
      {
        id: "status",
        header: "Status",
        cell: ({ row }) => {
          const listing = row.original;
          const isApproved =
            listing.approval_status === ListingApprovalStatus.APPROVED;
          const isActive = isApproved && listing.status === ListingStatus.ACTIVE;
          const isRowToggling = togglingId === listing.id;

          return (
            <div className="flex items-center gap-2 min-w-[110px]">
              <Switch
                checked={isActive}
                disabled={!isApproved || isRowToggling}
                onCheckedChange={() => onToggleActive(listing)}
                className="cursor-pointer data-[checked]:bg-emerald-600"
                title={
                  isApproved
                    ? isActive
                      ? "Active"
                      : "Inactive"
                    : "Only approved listings can be toggled"
                }
              />
              <span
                className={`text-xs font-semibold select-none ${
                  !isApproved
                    ? "text-slate-400"
                    : isActive
                    ? "text-emerald-700"
                    : "text-slate-500"
                }`}
              >
                {!isApproved ? "Disabled" : isActive ? "Active" : "Inactive"}
              </span>
            </div>
          );
        },
      },
      {
        id: "created_at",
        header: "Created Date",
        cell: ({ row }) => (
          <span className="text-xs text-slate-500 whitespace-nowrap">
            {formatDate(row.original.created_at)}
          </span>
        ),
      },
      {
        id: "actions",
        header: "Actions",
        cell: ({ row }) => (
          <ListingActionsCell
            listing={row.original}
            onDelete={onDelete}
            onCompletePayment={onCompletePayment}
          />
        ),
      },
    ],
    [currentPage, pageLimit, onToggleActive, onDelete, onCompletePayment, togglingId]
  );

  return (
    <DataTable
      columns={columns}
      data={data}
      isLoading={isLoading}
      total={total}
      currentPage={currentPage}
      pageLimit={pageLimit}
      onPageChange={onPageChange}
      emptyMessage={
        hasActiveFilter
          ? "No listings found matching your criteria."
          : "No listings found."
      }
    />
  );
}

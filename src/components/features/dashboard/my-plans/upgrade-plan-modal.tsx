"use client";

import { Modal } from "@/components/common/modal";
import { Button } from "@/components/ui/button";
import { ListingPlanTier, PaymentType } from "@/enums";
import { cn, formatDate } from "@/lib/utils";
import {
  resolvePlanTier,
  useActiveSubscriptionPlans,
  useMyPlanUsage,
  type ListingWithRelations,
} from "@/services";
import {
  Check,
  Crown,
  Lock,
  MapPin,
  Rocket,
  ShieldCheck,
} from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";

export interface UpgradePaymentSelection {
  listing: ListingWithRelations;
  planId: string;
  planName: string;
  planTier: typeof ListingPlanTier.FEATURED | typeof ListingPlanTier.FEATURED_PRO;
  amount: number;
  durationLabel: string;
  paymentType: typeof PaymentType.UPGRADE;
}

interface UpgradePlanModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedListing: ListingWithRelations | null;
  initialPlanId?: typeof ListingPlanTier.FEATURED | typeof ListingPlanTier.FEATURED_PRO;
  onProceedToPayment: (selection: UpgradePaymentSelection) => void;
}

export function UpgradePlanModal({
  open,
  onOpenChange,
  selectedListing,
  initialPlanId = ListingPlanTier.FEATURED,
  onProceedToPayment,
}: UpgradePlanModalProps) {
  const [chosenPlanId, setChosenPlanId] = useState<typeof ListingPlanTier.FEATURED | typeof ListingPlanTier.FEATURED_PRO>(ListingPlanTier.FEATURED);

  useEffect(() => {
    if (initialPlanId) {
      setChosenPlanId(initialPlanId);
    }
  }, [initialPlanId, open]);

  const { data: dbPlans } = useActiveSubscriptionPlans();
  const { data: planUsage = {} } = useMyPlanUsage();

  // Dynamically resolve active plans based on tier
  const featuredPlan = dbPlans?.find(
    (p) => resolvePlanTier(p.name) === "featured"
  );

  const featuredProPlan = dbPlans?.find(
    (p) => resolvePlanTier(p.name) === "featured-pro"
  );

  const featuredLimit = featuredPlan?.listings_limit;
  const featuredUsed = featuredPlan ? planUsage[featuredPlan.id] ?? 0 : 0;
  const isFeaturedLocked =
    typeof featuredLimit === "number" &&
    featuredLimit > 0 &&
    featuredUsed >= featuredLimit;

  const featuredProLimit = featuredProPlan?.listings_limit;
  const featuredProUsed = featuredProPlan
    ? planUsage[featuredProPlan.id] ?? 0
    : 0;
  const isFeaturedProLocked =
    typeof featuredProLimit === "number" &&
    featuredProLimit > 0 &&
    featuredProUsed >= featuredProLimit;

  // Auto-select available plan if initial/chosen plan reached its limit
  useEffect(() => {
    if (!open) return;
    if (chosenPlanId === ListingPlanTier.FEATURED && isFeaturedLocked && !isFeaturedProLocked) {
      setChosenPlanId(ListingPlanTier.FEATURED_PRO);
    } else if (
      chosenPlanId === ListingPlanTier.FEATURED_PRO &&
      isFeaturedProLocked &&
      !isFeaturedLocked
    ) {
      setChosenPlanId(ListingPlanTier.FEATURED);
    }
  }, [open, chosenPlanId, isFeaturedLocked, isFeaturedProLocked]);

  const isChosenLocked =
    chosenPlanId === ListingPlanTier.FEATURED ? isFeaturedLocked : isFeaturedProLocked;

  const featuredPrice = featuredPlan ? Number(featuredPlan.price) : 199;
  const featuredProPrice = featuredProPlan
    ? Number(featuredProPlan.price)
    : 499;

  const targetPlan =
    chosenPlanId === ListingPlanTier.FEATURED ? featuredPlan : featuredProPlan;
  const basePriceNum =
    chosenPlanId === ListingPlanTier.FEATURED ? featuredPrice : featuredProPrice;

  const currentPlanLabel =
    selectedListing?.plan?.name || selectedListing?.plan_tier || "Free";
  const currentExpiryLabel = selectedListing?.plan_expires_at
    ? formatDate(selectedListing.plan_expires_at)
    : selectedListing?.approval_status || "—";

  const handlePay = () => {
    if (!selectedListing || !targetPlan || isChosenLocked) return;
    onOpenChange(false);
    onProceedToPayment({
      listing: selectedListing,
      planId: targetPlan.id,
      planName: targetPlan.name,
      planTier: chosenPlanId,
      amount: Number(targetPlan.price),
      durationLabel: `${targetPlan.duration_months || 3} Months`,
      paymentType: PaymentType.UPGRADE,
    });
  };

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      maxWidth="sm:max-w-xl"
      title="Upgrade Business Plan"
      description="Select a upgrade plan to boost your business visibility and reach."
      headerIcon={<Crown className="size-5 text-[#5c67f2]" />}
      footer={
        <div className="flex items-center justify-end gap-2.5 w-full">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="h-10 px-4 font-semibold  cursor-pointer"
          >
            Cancel
          </Button>

          <Button
            type="button"
            disabled={!selectedListing || !targetPlan || isChosenLocked}
            onClick={handlePay}
            className="h-10 px-5 font-semibold cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
          >
            {isChosenLocked ? (
              <>
                <Lock className="size-4.75" />
                <span>Limit Reached</span>
              </>
            ) : (
              <>
                <ShieldCheck className="size-4.75" />
                <span>Proceed to Pay ₹{basePriceNum}</span>
              </>
            )}
          </Button>
        </div>
      }
    >
      <div className="space-y-4 pt-1">
        {/* Selected Listing Information Card */}
        {selectedListing && (
          <div className="p-3.5 rounded-xl bg-slate-50/90 border border-slate-200/80 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="relative w-12.5 h-12.5 rounded-md overflow-hidden shrink-0 border border-slate-200 bg-white">
                <Image
                  src={selectedListing.logo}
                  alt={selectedListing.name}
                  fill
                  className="object-cover"
                />
              </div>
              <div className="min-w-0 space-y-0.5">
                <h5 className="text-sm font-bold text-slate-900 truncate">
                  {selectedListing.name}
                </h5>
                <div className="flex flex-wrap items-center gap-x-1.75 gap-y-0.5 text-xs text-slate-500">
                  {selectedListing.category?.name && (
                    <span className="font-semibold text-indigo-600">
                      {selectedListing.category.name}
                    </span>
                  )}
                  {selectedListing.category?.name && selectedListing.city?.name && (
                    <span>&bull;</span>
                  )}
                  {selectedListing.city?.name && (
                    <span className="inline-flex items-center gap-0.5 truncate">
                      <MapPin className="size-3.5 shrink-0 text-slate-500" />
                      {selectedListing.city.name}
                    </span>
                  )}
                </div>
                {selectedListing.plan_expires_at && (
                  <p className="text-xs text-slate-800">
                    Valid till {currentExpiryLabel}
                  </p>
                )}
              </div>
            </div>
            <span className="shrink-0 px-2.5 py-1.25 rounded-md bg-white border border-slate-200 text-xs font-semibold text-slate-700">
              {currentPlanLabel}
            </span>
          </div>
        )}

        {/* Choose Upgrade Plan */}
        <div className="space-y-2.5">
          <label className="text-sm font-bold text-slate-800 block">
            Choose Upgrade Plan
          </label>
          <div className="grid grid-cols-1 gap-3">
            {/* Featured Listing */}
            <div
              onClick={() => !isFeaturedLocked && setChosenPlanId(ListingPlanTier.FEATURED)}
              aria-disabled={isFeaturedLocked}
              className={cn(
                "p-4 rounded-xl border-2 transition-all",
                isFeaturedLocked
                  ? "bg-slate-50/90 border-slate-200 opacity-75 cursor-not-allowed"
                  : chosenPlanId === ListingPlanTier.FEATURED
                  ? "border-[#5c67f2] bg-indigo-50/40 shadow-xs cursor-pointer"
                  : "border-slate-200 hover:border-slate-300 bg-white cursor-pointer"
              )}
            >
              <div className="flex items-center justify-between mb-2.5 gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700 bg-amber-100/80 px-2.5 py-0.5 rounded-md">
                  {featuredPlan?.tag || "MOST POPULAR"}
                </span>
                <div className="flex items-center gap-2">
                  {isFeaturedLocked ? (
                    <span className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-[10px] font-bold text-rose-700">
                      <Lock className="size-3 text-rose-600" />
                      Limit Reached ({featuredUsed}/{featuredLimit})
                    </span>
                  ) : (
                    <>
                      {typeof featuredLimit === "number" && featuredLimit > 0 && (
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200/80">
                          {featuredUsed}/{featuredLimit} Used
                        </span>
                      )}
                      {chosenPlanId === "featured" ? (
                        <span className="size-4.5 rounded-full bg-[#5c67f2] text-white flex items-center justify-center shrink-0">
                          <Check className="size-3 stroke-[3]" />
                        </span>
                      ) : null}
                    </>
                  )}
                </div>
              </div>

              <h5 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <Crown className="size-4 text-amber-500 fill-amber-400" />
                <span>{featuredPlan?.name || "Featured Listing"}</span>
              </h5>

              <div className="mt-1.5 flex items-baseline gap-1">
                <span className="text-xl font-extrabold text-slate-900">
                  ₹{featuredPrice}
                </span>
                <span className="text-xs text-slate-500">
                  {featuredPlan?.period || "/ 3 months"}
                </span>
              </div>

              <div className="border-t border-slate-100 my-3" />

              <ul className="space-y-1.5">
                {(featuredPlan?.included_features?.length
                  ? featuredPlan.included_features
                  : [
                      "Featured badge on listing",
                      "Priority in category & search",
                      "Up to 3x more profile views",
                    ]
                ).map((feat) => (
                  <li
                    key={feat}
                    className="flex items-center gap-2 text-xs text-slate-600"
                  >
                    <div className="w-4 h-4 rounded-full flex items-center justify-center shrink-0 mt-0.5 bg-amber-100 text-amber-700">
                      <Check size={11} strokeWidth={3} />
                    </div>
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Featured Pro */}
            <div
              onClick={() =>
                !isFeaturedProLocked && setChosenPlanId(ListingPlanTier.FEATURED_PRO)
              }
              aria-disabled={isFeaturedProLocked}
              className={cn(
                "p-4 rounded-xl border-2 transition-all",
                isFeaturedProLocked
                  ? "bg-slate-50/90 border-slate-200 opacity-75 cursor-not-allowed"
                  : chosenPlanId === ListingPlanTier.FEATURED_PRO
                  ? "border-[#5c67f2] bg-indigo-50/40 shadow-xs cursor-pointer"
                  : "border-slate-200 hover:border-slate-300 bg-white cursor-pointer"
              )}
            >
              <div className="flex items-center justify-between mb-2.5 gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-md">
                  {featuredProPlan?.tag || "MAX VISIBILITY"}
                </span>
                <div className="flex items-center gap-2">
                  {isFeaturedProLocked ? (
                    <span className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-[10px] font-bold text-rose-700">
                      <Lock className="size-3 text-rose-600" />
                      Limit Reached ({featuredProUsed}/{featuredProLimit})
                    </span>
                  ) : (
                    <>
                      {typeof featuredProLimit === "number" &&
                        featuredProLimit > 0 && (
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200/80">
                            {featuredProUsed}/{featuredProLimit} Used
                          </span>
                        )}
                      {chosenPlanId === "featured-pro" ? (
                        <span className="size-4.5 rounded-full bg-[#5c67f2] text-white flex items-center justify-center shrink-0">
                          <Check className="size-3 stroke-[3]" />
                        </span>
                      ) : null}
                    </>
                  )}
                </div>
              </div>

              <h5 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <Rocket className="size-4 text-indigo-600" />
                <span>{featuredProPlan?.name || "Featured Pro"}</span>
              </h5>

              <div className="mt-1.5 flex items-baseline gap-1">
                <span className="text-xl font-extrabold text-slate-900">
                  ₹{featuredProPrice}
                </span>
                <span className="text-xs text-slate-500">
                  {featuredProPlan?.period || "/ 3 months"}
                </span>
              </div>

              <div className="border-t border-slate-100 my-3" />

              <ul className="space-y-1.5">
                {(featuredProPlan?.included_features?.length
                  ? featuredProPlan.included_features
                  : [
                      "Homepage spotlight placement",
                      "Services & Products showcase",
                      "Top rank across all searches",
                    ]
                ).map((feat) => (
                  <li
                    key={feat}
                    className="flex items-center gap-2 text-xs text-slate-600"
                  >
                    <div className="w-4 h-4 rounded-full flex items-center justify-center shrink-0 mt-0.5 bg-purple-100 text-purple-700">
                      <Check size={11} strokeWidth={3} />
                    </div>
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

      </div>
    </Modal>
  );
}

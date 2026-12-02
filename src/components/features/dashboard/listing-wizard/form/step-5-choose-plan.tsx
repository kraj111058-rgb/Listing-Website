"use client";

import { FieldError } from "@/components/ui/field";
import { ListingPlanTier } from "@/enums";
import { cn } from "@/lib/utils";
import type { ListingWizardFormValues } from "@/schemas";
import {
  getPlanTheme,
  resolvePlanTier,
  useActiveSubscriptionPlans,
  useMyPlanUsage,
} from "@/services";
import { AlertCircle, Check, Lock } from "lucide-react";
import { useEffect, useMemo } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import { PlanCardSkeleton } from "./plan-card-skeleton";

interface Step5ChoosePlanProps {
  preferredTier?: string;
}

export function Step5ChoosePlan({ preferredTier }: Step5ChoosePlanProps) {
  const {
    setValue,
    control,
    formState: { errors },
  } = useFormContext<ListingWizardFormValues>();

  const { data: plans, isLoading: isPlansLoading } = useActiveSubscriptionPlans();
  const { data: planUsage = {}, isLoading: isUsageLoading } = useMyPlanUsage();

  const selectedPlanId = useWatch({ control, name: "plan_id" }) || "";
  const isLoading = isPlansLoading || isUsageLoading;

  // Exclude Banner Ads packages; Step 5 only displays the 3 listing plans
  const listingPlans = useMemo(
    () =>
      (plans || []).filter(
        (plan) => resolvePlanTier(plan.name) !== "banner-ads"
      ),
    [plans]
  );

  // Check whether every plan slot for this user has been exhausted
  const allPlansFull = useMemo(() => {
    if (listingPlans.length === 0) return false;
    return listingPlans.every((plan) => {
      const limit = plan.listings_limit;
      if (typeof limit !== "number" || limit < 0) return false;
      return (planUsage[plan.id] || 0) >= limit;
    });
  }, [listingPlans, planUsage]);

  // Auto-select the first available unlocked plan when none/locked plan is active
  useEffect(() => {
    if (isLoading || listingPlans.length === 0) return;

    const currentPlanObj = listingPlans.find((p) => p.id === selectedPlanId);
    const currentUsed = currentPlanObj ? planUsage[currentPlanObj.id] || 0 : 0;
    const isCurrentValid =
      Boolean(currentPlanObj) &&
      (typeof currentPlanObj?.listings_limit !== "number" ||
        currentUsed < currentPlanObj.listings_limit);

    if (isCurrentValid) return;

    const preferredPlan = preferredTier
      ? listingPlans.find((plan) => {
          if (resolvePlanTier(plan.name) !== preferredTier) return false;
          const limit = plan.listings_limit;
          if (typeof limit !== "number" || limit < 0) return true;
          return (planUsage[plan.id] || 0) < limit;
        })
      : undefined;

    const firstAvailable =
      preferredPlan ??
      listingPlans.find((plan) => {
        const limit = plan.listings_limit;
        if (typeof limit !== "number" || limit < 0) return true;
        return (planUsage[plan.id] || 0) < limit;
      });

    if (firstAvailable) {
      const tier = resolvePlanTier(firstAvailable.name) as ListingPlanTier;
      setValue("plan_id", firstAvailable.id);
      setValue("plan_tier", tier);
    } else if (selectedPlanId) {
      setValue("plan_id", "");
    }
  }, [
    isLoading,
    listingPlans,
    planUsage,
    preferredTier,
    selectedPlanId,
    setValue,
  ]);

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Step Header */}
      <div className="border-b border-slate-100 pb-3">
        <h3 className="text-base font-bold text-slate-900">
          Choose Your Plan
        </h3>
        <p className="text-xs text-slate-500 mt-0.5">
          Select the listing package that best fits your business promotion and growth goals.
        </p>
      </div>

      {/* Warning Banner when all plan limits are exhausted */}
      {!isLoading && allPlansFull && (
        <div className="rounded-xl border border-rose-200 bg-rose-50/80 p-4 flex items-start gap-3 text-xs text-rose-800">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold text-rose-900">
              All Subscription Plan Limits Reached
            </p>
            <p className="mt-0.5 leading-relaxed">
              You have reached the maximum active or pending listings allowed across all available plans. Wait for expired plans or manage existing listings in My Listings.
            </p>
          </div>
        </div>
      )}

      {/* Package Grid */}
      <div className="py-2">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 items-stretch">
          {isLoading ? (
            <PlanCardSkeleton count={3} />
          ) : listingPlans.length === 0 ? (
            <div className="col-span-full py-16 text-center border-2 border-border rounded-xl px-6 bg-slate-50/50">
              <p className="text-lg font-semibold text-slate-700">
                No active subscription plans available.
              </p>
              <p className="text-sm text-slate-500 mt-2">
                Please configure active plans in the admin panel.
              </p>
            </div>
          ) : (
            listingPlans.map((plan) => {
              const theme = getPlanTheme(plan);
              const planTier = (
                theme.tier === "banner-ads" ? ListingPlanTier.FREE : theme.tier
              ) as ListingPlanTier;

              const usedCount = planUsage[plan.id] || 0;
              const limit = plan.listings_limit;
              const hasLimit = typeof limit === "number" && limit >= 0;
              const isLimitReached = hasLimit && usedCount >= limit;
              const isSelected = !isLimitReached && selectedPlanId === plan.id;

              const handleSelectPlan = () => {
                if (isLimitReached) return;
                setValue("plan_tier", planTier, { shouldDirty: true });
                setValue("plan_id", plan.id, { shouldDirty: true });
              };

              return (
                <div
                  key={plan.id}
                  onClick={handleSelectPlan}
                  aria-disabled={isLimitReached}
                  className={cn(
                    "rounded-2xl p-6 sm:p-7 flex flex-col justify-between transition-all duration-200 relative",
                    isLimitReached
                      ? "bg-slate-50/90 border border-slate-200 opacity-75 cursor-not-allowed"
                      : isSelected
                      ? "bg-white border-2 border-[#5c67f2] shadow-xl shadow-indigo-500/10 ring-4 ring-indigo-50/70 cursor-pointer"
                      : "bg-white border border-slate-200 hover:border-slate-300 hover:shadow-md cursor-pointer"
                  )}
                >
                  {/* Top Badge: Popular or Limit Reached */}
                  {isLimitReached ? (
                    <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 flex items-center rounded-full shadow-sm whitespace-nowrap z-10 border border-rose-200 bg-rose-50 px-3 py-1 gap-1.5">
                      <Lock className="w-3 h-3 text-rose-600" />
                      <span className="text-rose-700 text-[10px] sm:text-[11px] font-extrabold uppercase tracking-wider">
                        Limit Reached ({usedCount}/{limit})
                      </span>
                    </div>
                  ) : (
                    plan.popular && (
                      <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 flex items-center rounded-full shadow-md shadow-indigo-500/15 overflow-hidden whitespace-nowrap z-10 border border-white/60">
                        <span className="bg-indigo-600 text-white text-[10px] sm:text-[11px] font-extrabold uppercase tracking-wider px-3.5 py-1 whitespace-nowrap">
                          MOST POPULAR
                        </span>
                      </div>
                    )
                  )}

                  <div>
                    {/* Icon & Selection Indicator */}
                    <div className="flex items-start justify-between gap-2 mb-4 pt-1">
                      <div
                        className={cn(
                          "w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shadow-xs",
                          theme.iconStyle
                        )}
                      >
                        <span>{plan.icon || theme.icon}</span>
                      </div>

                      <div className="flex items-center gap-2">
                        {hasLimit && !isLimitReached && (
                          <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200/80">
                            {usedCount}/{limit} Used
                          </span>
                        )}

                        <div
                          className={cn(
                            "w-6 h-6 rounded-full flex items-center justify-center transition-all",
                            isLimitReached
                              ? "bg-slate-200 text-slate-500"
                              : isSelected
                              ? "bg-[#5c67f2] text-white shadow-xs"
                              : "border-2 border-slate-300"
                          )}
                        >
                          {isLimitReached ? (
                            <Lock className="w-3 h-3" />
                          ) : (
                            isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Tag & Plan Name */}
                    <div className="mb-1">
                      <span
                        className={cn(
                          "text-[11px] font-bold tracking-wider uppercase",
                          theme.tagColor
                        )}
                      >
                        {plan.tag || theme.tag}
                      </span>
                    </div>
                    <h4 className="text-xl font-extrabold text-slate-900 mb-3">
                      {plan.name}
                    </h4>

                    {/* Price */}
                    <div className="flex items-baseline gap-1.5 mb-4">
                      <span className="text-3xl font-extrabold text-slate-900 tracking-tight leading-none">
                        ₹{plan.price}
                      </span>
                      <span className="text-slate-500 font-semibold text-xs">
                        {plan.period || "/ 3 months"}
                      </span>
                    </div>

                    {/* Headline & Description */}
                    <div className="space-y-1 pb-5 border-b border-slate-100">
                      {(plan.headline || theme.headline.text) && (
                        <h5 className={cn("font-bold text-xs", theme.tagColor)}>
                          {plan.headline || theme.headline.text}
                        </h5>
                      )}
                      <p className="text-xs text-slate-500 leading-relaxed">
                        {plan.description}
                      </p>
                    </div>

                    {/* Features List */}
                    <div className="py-5 space-y-3">
                      <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                        Features Included
                      </div>
                      <ul className="space-y-2.5 text-xs">
                        {(plan.included_features || []).map((feature, idx) => (
                          <li
                            key={idx}
                            className="flex items-start gap-2.5 text-slate-700 font-medium"
                          >
                            <div
                              className={cn(
                                "w-4 h-4 rounded-full flex items-center justify-center shrink-0 mt-0.5",
                                theme.checkBg
                              )}
                            >
                              <Check size={11} strokeWidth={3} />
                            </div>
                            <span>{feature}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Bottom Select Action Button */}
                  <div className="pt-4 border-t border-slate-100">
                    <button
                      type="button"
                      disabled={isLimitReached}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSelectPlan();
                      }}
                      className={cn(
                        "w-full py-2.5 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all",
                        isLimitReached
                          ? "bg-slate-200/80 text-slate-500 border border-slate-200 cursor-not-allowed"
                          : isSelected
                          ? "bg-[#5c67f2] text-white shadow-sm cursor-pointer"
                          : "bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200/80 cursor-pointer"
                      )}
                    >
                      {isLimitReached ? (
                        <>
                          <Lock className="w-3.5 h-3.5" />
                          <span>Limit Reached</span>
                        </>
                      ) : isSelected ? (
                        <>
                          <Check className="w-3.5 h-3.5 stroke-[3]" />
                          <span>Selected Plan</span>
                        </>
                      ) : (
                        <span>Choose {plan.name}</span>
                      )}
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
        {errors.plan_id?.message && <FieldError>{errors.plan_id?.message}</FieldError>}
      </div>
    </div>
  );
}

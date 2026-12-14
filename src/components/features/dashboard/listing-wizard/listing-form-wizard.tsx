"use client";

import { AlertModal, Loader } from "@/components/common";
import { Button } from "@/components/ui/button";
import { ListingPaymentStatus, ListingPlanTier, PaymentType } from "@/enums";
import { SUPABASE_CONSTANTS } from "@/lib/supabase";
import {
  listingWizardSchema,
  stepFieldsMap,
  type CustomPaymentFormValues,
  type ListingWizardFormValues,
} from "@/schemas";
import {
  useActiveSubscriptionPlans,
  useCreateListing,
  useCurrentUser,
  useMyListingById,
  useRemoveFiles,
  useSubmitPayment,
  useUpdateListing,
  useUploadFile,
  type CreateListingPayload,
  type UpdateListingPayload,
} from "@/services";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, ArrowLeft, ArrowRight, Check } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { CustomUpiPaymentModal } from "../payments";
import {
  FormSuccessCard,
  Step1BasicInfo,
  Step2ContactLocation,
  Step3PhotosSocial,
  Step4SeoDetails,
  Step5ChoosePlan,
  StepperHeader,
} from "./form";

interface ListingFormWizardProps {
  mode?: "create" | "edit";
  listingId?: string;
  initialPlanTier?: string;
  initialPendingPaymentId?: string;
}

interface CreatedListingForPayment {
  id: string;
  name: string;
  planId: string;
  planName: string;
  planTier:
    | typeof ListingPlanTier.FEATURED
    | typeof ListingPlanTier.FEATURED_PRO;
  amount: number;
  durationLabel: string;
}

const DEFAULT_LISTING_VALUES: ListingWizardFormValues = {
  // Step 1: Basic Information
  name: "",
  slug: "",
  category_id: "",
  short_description: "",
  full_description: "",
  established: "",
  employees: "",
  gstin: "",
  tags: [],

  // Step 2: Location & Contact + Business Hours
  state_id: "",
  city_id: "",
  address: "",
  pincode: "",
  latitude: "",
  longitude: "",
  phone: "",
  secondary_phone: "",
  email: "",
  website: "",
  is_24x7: false,
  open_time: "",
  close_time: "",
  closed_days: [],

  // Step 3: Photos & Social Links
  logo: "",
  gallery: [],
  whatsapp: "",
  facebook: "",
  instagram: "",
  twitter: "",
  linkedin: "",
  youtube: "",

  // Step 4: SEO Details
  meta_title: "",
  meta_description: "",
  meta_keywords: "",

  // Step 5: Choose Plan
  plan_tier: ListingPlanTier.FREE,
  plan_id: "",
};

export function ListingFormWizard({
  mode = "create",
  listingId,
  initialPlanTier,
  initialPendingPaymentId,
}: ListingFormWizardProps) {
  const router = useRouter();
  const isEdit = mode === "edit";
  const maxStep = isEdit ? 4 : 5;
  const pendingPaymentId = !isEdit ? initialPendingPaymentId : undefined;

  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitted, setIsSubmitted] = useState(false);

  // Local File state (uploaded to Supabase Storage ONLY on submit)
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [galleryFiles, setGalleryFiles] = useState<Record<string, File>>({});

  // Unsaved changes alert modal state
  const [showUnsavedModal, setShowUnsavedModal] = useState(false);
  const [pendingNavUrl, setPendingNavUrl] = useState<string | null>(null);
  const allowNavigationRef = useRef(false);
  const hydratedListingIdRef = useRef<string | null>(null);

  const [createdListingForPayment, setCreatedListingForPayment] = useState<CreatedListingForPayment | null>(null);

  const { data: currentUser } = useCurrentUser();
  const { data: plans = [] } = useActiveSubscriptionPlans();
  const {
    data: existingListing,
    isLoading: isListingLoading,
    error: listingError,
  } = useMyListingById(isEdit ? listingId : undefined);
  const { data: pendingPaymentListing, isLoading: isPendingPaymentLoading } = useMyListingById(pendingPaymentId);

  const { mutateAsync: uploadFile, isPending: isUploading } = useUploadFile();
  const { mutate: removeFiles, isPending: isRemoving } = useRemoveFiles();
  const { mutate: createListing, isPending: isCreating } = useCreateListing();
  const { mutate: updateListing, isPending: isUpdating } = useUpdateListing();
  const { mutate: submitPayment, isPending: isSubmittingPayment } = useSubmitPayment();
  const isPaymentSubmitting = isUploading || isSubmittingPayment;
  const isMutating = isUploading || isRemoving || isCreating || isUpdating;

  const methods = useForm<ListingWizardFormValues>({
    resolver: zodResolver(listingWizardSchema),
    mode: "onChange",
    defaultValues: DEFAULT_LISTING_VALUES,
  });

  const {
    handleSubmit,
    trigger,
    reset,
    control,
    formState: { isDirty },
  } = methods;

  const selectedPlanId = useWatch({ control, name: "plan_id" });
  const selectedPlanTier = useWatch({ control, name: "plan_tier" });
  const selectedPlan = plans.find((p) => p.id === selectedPlanId);
  const isPaidSelected =
    !isEdit &&
    selectedPlanTier !== ListingPlanTier.FREE &&
    Boolean(selectedPlan && Number(selectedPlan.price) > 0);

  // Hydrate Edit Mode form values once listing loads
  useEffect(() => {
    if (
      isEdit &&
      existingListing &&
      hydratedListingIdRef.current !== existingListing.id
    ) {
      hydratedListingIdRef.current = existingListing.id;
      reset({
        name: existingListing.name || "",
        slug: existingListing.slug || "",
        category_id: existingListing.category_id || "",
        short_description: existingListing.short_description || "",
        full_description: existingListing.full_description || "",
        established: existingListing.established || "",
        employees: existingListing.employees || "",
        gstin: existingListing.gstin || "",
        tags: existingListing.tags || [],
        state_id: existingListing.state_id || "",
        city_id: existingListing.city_id || "",
        address: existingListing.address || "",
        pincode: existingListing.pincode || "",
        latitude:
          existingListing.latitude !== null && existingListing.latitude !== undefined
            ? String(existingListing.latitude)
            : "",
        longitude:
          existingListing.longitude !== null && existingListing.longitude !== undefined
            ? String(existingListing.longitude)
            : "",
        phone: existingListing.phone || "",
        secondary_phone: existingListing.secondary_phone || "",
        email: existingListing.email || "",
        website: existingListing.website || "",
        is_24x7: Boolean(existingListing.is_24x7),
        open_time: existingListing.open_time || "",
        close_time: existingListing.close_time || "",
        closed_days: (existingListing.closed_days || []).filter(Boolean),
        logo: existingListing.logo || "",
        gallery: (existingListing.gallery || []).filter(Boolean),
        whatsapp: existingListing.whatsapp || "",
        facebook: existingListing.facebook || "",
        instagram: existingListing.instagram || "",
        twitter: existingListing.twitter || "",
        linkedin: existingListing.linkedin || "",
        youtube: existingListing.youtube || "",
        meta_title: existingListing.meta_title || "",
        meta_description: existingListing.meta_description || "",
        meta_keywords: existingListing.meta_keywords || "",
        plan_tier: existingListing.plan_tier || ListingPlanTier.FREE,
        plan_id: existingListing.plan_id || "",
      });
    }
  }, [isEdit, existingListing, reset]);

  const handleGalleryFilesAdd = (
    items: Array<{ preview: string; file: File }>
  ) => {
    setGalleryFiles((prev) => {
      const next = { ...prev };
      for (const item of items) {
        next[item.preview] = item.file;
      }
      return next;
    });
  };

  // Restore pending UPI payment modal across page refresh via ?pendingPayment=<id>
  useEffect(() => {
    if (isEdit || !pendingPaymentId || isPendingPaymentLoading || createdListingForPayment) {
      return;
    }

    if (
      pendingPaymentListing &&
      pendingPaymentListing.plan_tier !== ListingPlanTier.FREE &&
      pendingPaymentListing.payment_status === ListingPaymentStatus.UNPAID &&
      pendingPaymentListing.plan_id
    ) {
      setCreatedListingForPayment({
        id: pendingPaymentListing.id,
        name: pendingPaymentListing.name,
        planId: pendingPaymentListing.plan_id,
        planName: pendingPaymentListing.plan?.name || pendingPaymentListing.plan_tier,
        planTier: pendingPaymentListing.plan_tier as typeof ListingPlanTier.FEATURED | typeof ListingPlanTier.FEATURED_PRO,
        amount: Number(
          pendingPaymentListing.plan?.price ??
            (pendingPaymentListing.plan_tier === ListingPlanTier.FEATURED_PRO ? 499 : 199)
        ),
        durationLabel: `${pendingPaymentListing.plan?.duration_months || 3} Months`,
      });
      return;
    }

    router.replace("/dashboard/create-listing", { scroll: false });
  }, [
    isEdit,
    pendingPaymentId,
    isPendingPaymentLoading,
    pendingPaymentListing,
    createdListingForPayment,
    router,
  ]);

  // Check if user has unsaved progress
  const hasUnsavedChanges =
    (isDirty || currentStep > 1) &&
    !isSubmitted &&
    !createdListingForPayment;

  // 1. Browser Tab Close / Refresh Protection
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (hasUnsavedChanges && !isSubmitted) {
        e.preventDefault();
        e.returnValue = "";
        return "";
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [hasUnsavedChanges, isSubmitted]);

  // 2. Browser Back / Popstate Button Protection
  useEffect(() => {
    if (!hasUnsavedChanges || isSubmitted) return;

    window.history.pushState({ formGuard: true }, "", window.location.href);

    const handlePopState = () => {
      if (allowNavigationRef.current) return;
      window.history.pushState({ formGuard: true }, "", window.location.href);
      setPendingNavUrl("BACK");
      setShowUnsavedModal(true);
    };

    window.addEventListener("popstate", handlePopState);
    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, [hasUnsavedChanges, isSubmitted]);

  // 3. Document-Level Link Click Interceptor
  useEffect(() => {
    const handleClickCapture = (e: MouseEvent) => {
      if (isSubmitted || allowNavigationRef.current) return;
      if (!hasUnsavedChanges) return;

      const target = e.target as HTMLElement | null;
      const anchor = target?.closest("a");
      if (!anchor) return;

      const href = anchor.getAttribute("href");
      if (
        !href ||
        href.startsWith("#") ||
        href.startsWith("mailto:") ||
        href.startsWith("tel:") ||
        href.startsWith("javascript:") ||
        anchor.target === "_blank"
      ) {
        return;
      }

      const targetUrl = new URL(anchor.href, window.location.href);
      const currentUrl = new URL(window.location.href);
      if (
        targetUrl.pathname === currentUrl.pathname &&
        targetUrl.search === currentUrl.search
      ) {
        return;
      }

      e.preventDefault();
      e.stopPropagation();

      setPendingNavUrl(targetUrl.pathname + targetUrl.search);
      setShowUnsavedModal(true);
    };

    document.addEventListener("click", handleClickCapture, { capture: true });
    return () => {
      document.removeEventListener("click", handleClickCapture, {
        capture: true,
      });
    };
  }, [hasUnsavedChanges, isSubmitted]);

  const handleCancelClick = (targetUrl: string = "/dashboard/my-listings") => {
    if (hasUnsavedChanges) {
      setPendingNavUrl(targetUrl);
      setShowUnsavedModal(true);
    } else {
      router.push(targetUrl);
    }
  };

  const handleConfirmDiscard = () => {
    allowNavigationRef.current = true;
    setShowUnsavedModal(false);
    if (pendingNavUrl === "BACK") {
      window.history.go(-2);
    } else if (pendingNavUrl) {
      router.push(pendingNavUrl);
    } else {
      router.push("/dashboard/my-listings");
    }
  };

  const handleStay = () => {
    setShowUnsavedModal(false);
    setPendingNavUrl(null);
  };

  const handleNext = async (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    const fieldsToValidate = stepFieldsMap[currentStep];
    const isStepValid = await trigger(fieldsToValidate);
    if (!isStepValid) {
      return;
    }
    if (currentStep < maxStep) {
      setCurrentStep((prev) => prev + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handlePrev = (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (currentStep > 1) {
      setCurrentStep((prev) => prev - 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleSubmitSuccess = (oldFilesToRemove: string[] = []) => {
    if (oldFilesToRemove.length > 0) {
      removeFiles({ fileUrls: oldFilesToRemove });
    }
    setIsSubmitted(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Aligned with BlogForm & ProfileInfoForm: upload pending images only on submit, then mutate
  const onSubmit = async (data: ListingWizardFormValues) => {
    if (currentStep < maxStep) {
      await handleNext();
      return;
    }

    if (!currentUser?.id) return;

    let finalLogoUrl = data.logo;
    const filesToRemove: string[] = [];
    const newlyUploadedUrls: string[] = [];

    // 1. Upload Cover Image ONLY on submit if a new file was selected
    if (coverFile) {
      const coverRes = await uploadFile({
        file: coverFile,
        folder: SUPABASE_CONSTANTS.STORAGE.FOLDERS.LISTING_COVERS,
      });
      finalLogoUrl = coverRes.publicUrl;
      newlyUploadedUrls.push(coverRes.publicUrl);

      if (isEdit && existingListing?.logo && existingListing.logo !== finalLogoUrl) {
        filesToRemove.push(existingListing.logo);
      }
    } else if (isEdit && existingListing?.logo && !data.logo) {
      finalLogoUrl = "";
      filesToRemove.push(existingListing.logo);
    }

    // 2. Upload newly added Gallery Images ONLY on submit; preserve existing URLs
    const finalGalleryUrls = await Promise.all(
      (data.gallery || []).map(async (img) => {
        const pendingFile = galleryFiles[img];
        if (!pendingFile) return img;
        const galleryRes = await uploadFile({
          file: pendingFile,
          folder: SUPABASE_CONSTANTS.STORAGE.FOLDERS.LISTING_GALLERY,
        });
        newlyUploadedUrls.push(galleryRes.publicUrl);
        return galleryRes.publicUrl;
      })
    );

    // Track old gallery images removed or replaced during edit
    if (isEdit && Array.isArray(existingListing?.gallery)) {
      for (const oldUrl of existingListing.gallery) {
        if (oldUrl && !finalGalleryUrls.includes(oldUrl)) {
          filesToRemove.push(oldUrl);
        }
      }
    }

    // 3. Construct clean payload spreading form data
    const is24x7 = Boolean(data.is_24x7);
    const latNum = data.latitude?.trim() ? Number(data.latitude) : null;
    const lngNum = data.longitude?.trim() ? Number(data.longitude) : null;

    const basePayload: UpdateListingPayload = {
      name: data.name.trim(),
      slug: data.slug.trim().toLowerCase(),
      category_id: data.category_id,
      short_description: data.short_description.trim(),
      full_description: data.full_description.trim(),
      established: data.established?.trim() || null,
      employees: data.employees?.trim() || null,
      gstin: data.gstin?.trim().toUpperCase() || null,
      tags: (data.tags || []).map((t) => t.trim()).filter(Boolean),
      state_id: data.state_id,
      city_id: data.city_id,
      address: data.address.trim(),
      pincode: data.pincode.trim(),
      latitude: latNum !== null && !Number.isNaN(latNum) ? latNum : null,
      longitude: lngNum !== null && !Number.isNaN(lngNum) ? lngNum : null,
      phone: data.phone.trim(),
      secondary_phone: data.secondary_phone?.trim() || null,
      email: data.email.trim().toLowerCase(),
      website: data.website?.trim() || null,
      is_24x7: is24x7,
      open_time: is24x7 ? null : data.open_time?.trim() || null,
      close_time: is24x7 ? null : data.close_time?.trim() || null,
      closed_days: is24x7 ? [] : (data.closed_days || []).filter(Boolean),
      logo: finalLogoUrl,
      gallery: finalGalleryUrls,
      whatsapp: data.whatsapp?.trim() || null,
      facebook: data.facebook?.trim() || null,
      instagram: data.instagram?.trim() || null,
      twitter: data.twitter?.trim() || null,
      linkedin: data.linkedin?.trim() || null,
      youtube: data.youtube?.trim() || null,
      meta_title: data.meta_title?.trim() || null,
      meta_description: data.meta_description?.trim() || null,
      meta_keywords: data.meta_keywords?.trim() || null,
    };

    const rollbackUploads = () => {
      if (newlyUploadedUrls.length > 0) {
        removeFiles({ fileUrls: newlyUploadedUrls });
      }
    };

    if (isEdit && listingId) {
      updateListing(
        { id: listingId, payload: basePayload },
        {
          onSuccess: () => handleSubmitSuccess(filesToRemove),
          onError: rollbackUploads,
        }
      );
      return;
    }

    const createPayload: CreateListingPayload = {
      ...(basePayload as Omit<CreateListingPayload, "user_id" | "plan_id" | "plan_tier">),
      user_id: currentUser.id,
      plan_id: data.plan_id,
      plan_tier: data.plan_tier,
    };

    createListing(createPayload, {
      onSuccess: (createdListing) => {
        if (
          data.plan_tier !== ListingPlanTier.FREE &&
          selectedPlan &&
          Number(selectedPlan.price) > 0
        ) {
          const months = selectedPlan.duration_months;
          setCreatedListingForPayment({
            id: createdListing.id,
            name: createdListing.name,
            planId: selectedPlan.id,
            planName: selectedPlan.name,
            planTier: data.plan_tier as typeof ListingPlanTier.FEATURED | typeof ListingPlanTier.FEATURED_PRO,
            amount: Number(selectedPlan.price),
            durationLabel: `${months} Months`,
          });
          router.replace(`/dashboard/create-listing?pendingPayment=${createdListing.id}`, { scroll: false });
          return;
        }
        handleSubmitSuccess();
      },
      onError: rollbackUploads,
    });
  };

  const handlePaymentModalSubmit = async (
    values: CustomPaymentFormValues,
    screenshotFile: File | null
  ) => {
    if (!createdListingForPayment || !currentUser?.id) return;

    let uploadedScreenshotUrl: string | null = null;

    if (screenshotFile) {
      const uploaded = await uploadFile({
        file: screenshotFile,
        folder: SUPABASE_CONSTANTS.STORAGE.FOLDERS.PAYMENTS,
      });
      uploadedScreenshotUrl = uploaded.publicUrl;
    }

    submitPayment(
      {
        user_id: currentUser.id,
        listing_id: createdListingForPayment.id,
        plan_id: createdListingForPayment.planId,
        plan_tier: createdListingForPayment.planTier,
        payment_type: PaymentType.NEW_LISTING,
        transaction_id: values.transaction_id,
        payment_screenshot: uploadedScreenshotUrl,
      },
      {
        onSuccess: () => {
          setCreatedListingForPayment(null);
          router.replace("/dashboard/create-listing", { scroll: false });
          handleSubmitSuccess();
        },
        onError: () => {
          if (uploadedScreenshotUrl) {
            removeFiles({ fileUrls: [uploadedScreenshotUrl] });
          }
        },
      }
    );
  };

  if (isEdit && isListingLoading) {
    return (
      <Loader text="Loading business listing details..." size="md" className="min-h-88.5" />
    );
  }

  if (!isEdit && pendingPaymentId && isPendingPaymentLoading && !createdListingForPayment) {
    return (
      <Loader text="Restoring payment details..." size="md" className="min-h-88.5" />
    );
  }

  if (isEdit && (listingError || !existingListing)) {
    return (
      <div className="w-full max-w-3xl mx-auto mt-15 px-4 py-17">
        <div className="bg-white rounded-3xl border border-slate-200/80 p-10 text-center space-y-4 shadow-2xs">
          <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
            <AlertCircle className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-slate-900">
              Listing Not Found
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              This listing does not exist or you do not have permission to edit it.
            </p>
          </div>
          <Link href="/dashboard/my-listings" className="inline-block pt-2">
            <Button
              type="button"
              className="h-10 px-5 rounded-[10px] bg-[#5c67f2] hover:bg-[#4f59e0] text-white font-semibold cursor-pointer"
            >
              Back to My Listings
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  if (isSubmitted) {
    return (
      <div className="w-full min-h-screen bg-[#f8f9fc] py-10 px-4 flex items-center justify-center">
        <FormSuccessCard mode={mode} />
      </div>
    );
  }

  const isSubmitDisabled =
    isMutating ||
    !currentUser?.id ||
    (!isEdit && currentStep === 5 && !selectedPlanId);

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Title & Navigation Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            {isEdit ? "Edit Business Listing" : "Add New Business"}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            {isEdit
              ? "Update your business details across the 4 steps below. Edited listings are sent for admin re-approval."
              : "Complete the 5 steps below to showcase your business to thousands of daily visitors."}
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          disabled={isMutating}
          onClick={() => handleCancelClick("/dashboard/my-listings")}
          className="h-9 px-3.5 rounded-[9px] border-slate-200 text-xs font-semibold text-slate-700 hover:text-slate-900 cursor-pointer"
        >
          Cancel
        </Button>
      </div>

      {/* Stepper Header */}
      <StepperHeader currentStep={currentStep} mode={mode} />

      {/* Step Form Body */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-2xs">
        <FormProvider {...methods}>
          <form
            onSubmit={handleSubmit(onSubmit)}
            onKeyDown={(e) => {
              if (
                e.key === "Enter" &&
                (e.target as HTMLElement).tagName !== "TEXTAREA"
              ) {
                e.preventDefault();
                if (currentStep < maxStep) {
                  void handleNext();
                }
              }
            }}
          >
            <fieldset disabled={isMutating} className="min-w-0">
              {currentStep === 1 && <Step1BasicInfo />}
              {currentStep === 2 && <Step2ContactLocation />}
              {currentStep === 3 && (
                <Step3PhotosSocial
                  onCoverFileSelect={setCoverFile}
                  onGalleryFilesAdd={handleGalleryFilesAdd}
                />
              )}
              {currentStep === 4 && <Step4SeoDetails />}
              {!isEdit && currentStep === 5 && (
                <Step5ChoosePlan preferredTier={initialPlanTier} />
              )}
            </fieldset>

            {/* Stepper Footer Buttons */}
            <div className="pt-6 mt-6 border-t border-slate-100 flex items-center justify-between gap-3">
              {currentStep > 1 ? (
                <Button
                  key="wizard-prev-btn"
                  type="button"
                  variant="outline"
                  disabled={isMutating}
                  onClick={handlePrev}
                  className="h-11 px-5 rounded-[10px] border-slate-200 text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer flex items-center gap-2"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Previous</span>
                </Button>
              ) : (
                <div />
              )}

              {currentStep < maxStep ? (
                <Button
                  key="wizard-next-btn"
                  type="button"
                  disabled={isMutating}
                  onClick={handleNext}
                  className="h-11 px-5 rounded-[10px] bg-[#5c67f2] hover:bg-[#4f59e0] text-white font-semibold text-xs sm:text-sm shadow-md shadow-indigo-500/20 cursor-pointer flex items-center gap-2"
                >
                  <span>Next</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>
              ) : (
                <Button
                  key="wizard-submit-btn"
                  type="submit"
                  disabled={isSubmitDisabled}
                  className="h-11 px-5 rounded-[10px] bg-[#5c67f2] hover:bg-[#4f59e0] text-white font-semibold text-xs sm:text-sm shadow-md shadow-indigo-500/20 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {isMutating ? (
                    <>
                      <Loader inline size="sm" />
                      <span>
                        {isEdit ? "Updating Listing..." : "Submitting Listing..."}
                      </span>
                    </>
                  ) : (
                    <>
                      <Check className="w-4 h-4 stroke-[2.5]" />
                      <span>
                        {isEdit
                          ? "Update & Submit"
                          : isPaidSelected && selectedPlan
                          ? `Proceed to Pay ₹${Number(selectedPlan.price)}`
                          : "Submit"}
                      </span>
                    </>
                  )}
                </Button>
              )}
            </div>
          </form>
        </FormProvider>
      </div>

      {/* Unsaved Changes Confirmation Dialog */}
      <AlertModal
        open={showUnsavedModal}
        onOpenChange={(isOpen) => {
          if (!isOpen) handleStay();
        }}
        title="Unsaved Listing Changes"
        description="You have unsaved changes in your listing form. If you leave now, all your entered business details will be lost."
        confirmLabel="Discard & Leave"
        cancelLabel="Keep Editing"
        confirmVariant="destructive"
        onConfirm={handleConfirmDiscard}
      />

      {/* Step 5 Custom UPI Payment Modal */}
      {createdListingForPayment && (
        <CustomUpiPaymentModal
          open={Boolean(createdListingForPayment)}
          onOpenChange={(isOpen) => {
            if (!isOpen && !isPaymentSubmitting) {
              setCreatedListingForPayment(null);
            }
          }}
          listingName={createdListingForPayment.name}
          planName={createdListingForPayment.planName}
          planTier={createdListingForPayment.planTier}
          amount={createdListingForPayment.amount}
          durationLabel={createdListingForPayment.durationLabel}
          paymentType={PaymentType.NEW_LISTING}
          isSubmitting={isPaymentSubmitting}
          onSubmitPayment={handlePaymentModalSubmit}
        />
      )}
    </div>
  );
}

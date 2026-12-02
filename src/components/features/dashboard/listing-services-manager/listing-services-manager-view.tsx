"use client";

import { AlertModal, Loader, SelectWithLabel } from "@/components/common";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ListingApprovalStatus, ListingStatus } from "@/enums";
import { useDebounce } from "@/hooks";
import { SUPABASE_CONSTANTS } from "@/lib/supabase";
import { isPlanExpired } from "@/lib/utils";
import type { ServiceProductFormValues } from "@/schemas";
import { useMyListingById } from "@/services/listing";
import {
  useCreateListingService,
  useDeleteListingService,
  useMyListingServices,
  useMyListingServicesSummary,
  useToggleListingServiceStatus,
  useUpdateListingService,
  type ListingServiceProductData,
} from "@/services/services-products";
import { useRemoveFile, useUploadFile } from "@/services/storage";
import {
  AlertCircle,
  ArrowLeft,
  Briefcase,
  Building2,
  CheckCircle2,
  Clock,
  Crown,
  Lock,
  Plus,
  Search,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { ListingServicesTable } from "./listing-services-table";
import { ManageServiceModal } from "./manage-service-modal";

interface ListingServicesManagerViewProps {
  listingId: string;
}

export function ListingServicesManagerView({
  listingId,
}: ListingServicesManagerViewProps) {
  // 1. Fetch real listing details for ownership, approval & plan check
  const { data: listing, isLoading: isListingLoading } =
    useMyListingById(listingId);

  // Filter, search & pagination state
  const [activeCategory, setActiveCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearch = useDebounce(searchQuery.trim(), 400);
  const [page, setPage] = useState(1);
  const pageLimit = 10;

  // Modals state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] =
    useState<ListingServiceProductData | null>(null);
  const [selectedImageFile, setSelectedImageFile] = useState<File | null>(null);
  const [deletingItem, setDeletingItem] =
    useState<ListingServiceProductData | null>(null);

  // 2. Fetch summary (totalCount for plan limit + distinct categories)
  const { data: summary } = useMyListingServicesSummary(listing?.id);
  const totalUsedCount = summary?.totalCount ?? 0;
  const categories = useMemo(
    () => summary?.categories ?? [],
    [summary?.categories]
  );
  const categoryOptions = useMemo(
    () => [
      { value: "All", label: "All Categories" },
      ...categories.map((cat) => ({ value: cat, label: cat })),
    ],
    [categories]
  );
  const listingCategoryName = listing?.category?.name;
  const suggestedCategories = useMemo(() => {
    if (categories.length > 0) return categories;
    return listingCategoryName ? [listingCategoryName] : [];
  }, [categories, listingCategoryName]);

  // 3. Fetch paginated services & products
  const { data: servicesResponse, isLoading: isServicesLoading } =
    useMyListingServices(listing?.id, {
      page,
      pageLimit,
      search: debouncedSearch,
      category: activeCategory !== "All" ? activeCategory : undefined,
    });

  const items = servicesResponse?.data ?? [];
  const total = servicesResponse?.total ?? 0;

  // 4. Mutations & storage helpers (aligned with ListingFormWizard & BlogForm)
  const { mutate: createService, isPending: isCreating } =
    useCreateListingService();
  const { mutate: updateService, isPending: isUpdating } =
    useUpdateListingService();
  const {
    mutate: toggleStatus,
    isPending: isTogglingStatus,
    variables: togglingVars,
  } = useToggleListingServiceStatus();
  const { mutate: deleteService, isPending: isDeleting } =
    useDeleteListingService();
  const { mutateAsync: uploadFile, isPending: isUploading } = useUploadFile();
  const { mutate: removeFile, isPending: isRemoving } = useRemoveFile();

  const togglingId = isTogglingStatus ? togglingVars?.id ?? null : null;
  const isSubmitting = isUploading || isRemoving || isCreating || isUpdating;

  // Handlers
  const handleOpenAdd = () => {
    setSelectedImageFile(null);
    setEditingItem(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item: ListingServiceProductData) => {
    setSelectedImageFile(null);
    setEditingItem(item);
    setIsModalOpen(true);
  };

  const handleToggleActive = (id: string, nextStatus: ListingStatus) => {
    toggleStatus({ id, status: nextStatus });
  };

  const handleSaveItem = async (
    data: ServiceProductFormValues,
    imageFile: File | null
  ) => {
    if (!listing) return;

    let uploadedImageUrl: string | null = null;
    let finalImageUrl: string | null = data.image?.trim() || null;
    let oldImageToRemove: string | null = null;

    // 1. Upload image ONLY on submit if a new file was selected
    if (imageFile) {
      const uploadRes = await uploadFile({
        file: imageFile,
        folder: SUPABASE_CONSTANTS.STORAGE.FOLDERS.LISTING_SERVICES_PRODUCTS,
      }).catch(() => null);
      if (!uploadRes) return;

      uploadedImageUrl = uploadRes.publicUrl;
      finalImageUrl = uploadRes.publicUrl;

      if (editingItem?.image && editingItem.image !== finalImageUrl) {
        oldImageToRemove = editingItem.image;
      }
    } else if (editingItem?.image && !data.image?.trim()) {
      finalImageUrl = null;
      oldImageToRemove = editingItem.image;
    }

    const parsedPrice =
      data.price.trim() === "" ? null : Math.round(Number(data.price.trim()));

    const baseFields = {
      name: data.name.trim(),
      category: data.category.trim(),
      description: data.description.trim(),
      price: parsedPrice,
      image: finalImageUrl,
      popular: data.popular,
      status: data.isActive ? ListingStatus.ACTIVE : ListingStatus.INACTIVE,
    };

    const handleSaveSuccess = (fileToRemove?: string | null) => {
      if (fileToRemove) {
        removeFile({ fileUrl: fileToRemove });
      }
      setSelectedImageFile(null);
      setEditingItem(null);
      setIsModalOpen(false);
    };

    const rollbackUpload = () => {
      if (uploadedImageUrl) {
        removeFile({ fileUrl: uploadedImageUrl });
      }
    };

    if (editingItem) {
      updateService(
        { id: editingItem.id, ...baseFields },
        {
          onSuccess: () => handleSaveSuccess(oldImageToRemove),
          onError: rollbackUpload,
        }
      );
      return;
    }

    createService(
      { listing_id: listing.id, ...baseFields },
      {
        onSuccess: () => handleSaveSuccess(),
        onError: rollbackUpload,
      }
    );
  };

  const handleDeleteConfirm = () => {
    if (!deletingItem) return;
    const imageToDelete = deletingItem.image;

    deleteService(deletingItem.id, {
      onSuccess: () => {
        if (imageToDelete) {
          removeFile({ fileUrl: imageToDelete });
        }
        if (items.length === 1) {
          if (page > 1) {
            setPage((prev) => prev - 1);
          } else if (activeCategory !== "All") {
            setActiveCategory("All");
          }
        }
        setDeletingItem(null);
      },
    });
  };

  if (isListingLoading) {
    return (
      <Loader
        text="Loading listing and catalog permissions..."
        className="py-24"
      />
    );
  }

  if (!listing) {
    return (
      <div className="bg-white rounded-3xl p-12 text-center border border-slate-200/80 space-y-4 max-w-xl mx-auto my-8">
        <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto text-slate-400">
          <AlertCircle size={28} />
        </div>
        <h3 className="font-bold text-lg text-slate-900">Listing Not Found</h3>
        <p className="text-xs text-slate-500">
          The requested listing could not be found or you do not have permission
          to manage its services and products.
        </p>
        <Link href="/dashboard/my-listings">
          <Button
            variant="outline"
            className="rounded-xl text-xs font-semibold cursor-pointer"
          >
            Back to My Listings
          </Button>
        </Link>
      </div>
    );
  }

  const isApproved = listing.approval_status === ListingApprovalStatus.APPROVED;
  const servicesLimit = listing.plan?.services_limit ?? 0;
  const isExpired = isPlanExpired(listing.plan_expires_at);
  const isLimitReached = servicesLimit > 0 && totalUsedCount >= servicesLimit;

  // 1) Listing Not Approved yet
  if (!isApproved) {
    return (
      <div className="space-y-6">
        <div>
          <Link
            href="/dashboard/my-listings"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-indigo-600 transition-colors"
          >
            <ArrowLeft size={14} />
            <span>Back to My Listings</span>
          </Link>
        </div>

        <div className="bg-white rounded-3xl p-8 sm:p-12 border border-amber-200/90 shadow-sm text-center max-w-2xl mx-auto space-y-5">
          <div className="w-16 h-16 rounded-3xl bg-amber-50 border border-amber-200 flex items-center justify-center mx-auto text-amber-600 shadow-xs">
            <Clock size={30} />
          </div>
          <div className="space-y-2">
            <Badge
              variant="amber"
              className="px-3 py-1 text-xs font-bold gap-1 rounded-full"
            >
              <span>Listing {listing.approval_status}</span>
            </Badge>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
              Catalog Available After Listing Approval
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 max-w-lg mx-auto leading-relaxed">
              <span className="font-bold text-slate-900">{listing.name}</span>{" "}
              is currently{" "}
              <span className="font-semibold">{listing.approval_status}</span>.
              You can manage Services &amp; Products once your listing is
              approved by the admin.
            </p>
          </div>
          <div className="flex items-center justify-center gap-3 pt-1">
            <Link href="/dashboard/my-listings">
              <Button
                variant="outline"
                className="h-10 px-5 rounded-xl font-semibold text-xs cursor-pointer"
              >
                Return to My Listings
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // 2) Plan has 0 services_limit (Free) OR Plan Expired
  if (servicesLimit <= 0 || isExpired) {
    const planLabel = listing.plan?.name || "Free Listing";

    return (
      <div className="space-y-6">
        <div>
          <Link
            href="/dashboard/my-listings"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-indigo-600 transition-colors"
          >
            <ArrowLeft size={14} />
            <span>Back to My Listings</span>
          </Link>
        </div>

        <div className="bg-white rounded-3xl p-8 sm:p-12 border border-amber-200/90 shadow-sm text-center max-w-2xl mx-auto space-y-6">
          <div className="w-16 h-16 rounded-3xl bg-amber-50 border border-amber-200 flex items-center justify-center mx-auto text-amber-600 shadow-xs">
            <Lock size={32} />
          </div>

          <div className="space-y-2">
            <Badge
              variant="amber"
              className="px-3 py-1 text-xs font-bold gap-1 rounded-full"
            >
              <Crown size={12} className="fill-amber-500" />
              <span>
                {isExpired
                  ? "Subscription Plan Expired"
                  : "Featured Plan Exclusive Feature"}
              </span>
            </Badge>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
              {isExpired
                ? "Renew Plan to Manage Services & Products"
                : "Services & Products Catalog Locked"}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 max-w-lg mx-auto leading-relaxed">
              <span className="font-bold text-slate-900">{listing.name}</span>{" "}
              is on the{" "}
              <span className="font-semibold text-slate-800">{planLabel}</span>
              {isExpired
                ? " and your plan validity has expired. Renew your plan to unlock your services & products catalog."
                : ". Direct Services & Products showcasing and lead capture are available on Featured and Featured Pro plans."}
            </p>
          </div>

          <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100 max-w-md mx-auto text-left space-y-2.5">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Paid Plan Catalog Benefits:
            </h4>
            <ul className="text-xs text-slate-600 space-y-2">
              <li className="flex items-center gap-2">
                <CheckCircle2 size={14} className="text-emerald-600 shrink-0" />
                <span>
                  Featured Plan: Up to 5 Services &amp; Products | Featured Pro:
                  Up to 10
                </span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 size={14} className="text-emerald-600 shrink-0" />
                <span>
                  Upload custom service/product photos, pricing &amp; popular tags
                </span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 size={14} className="text-emerald-600 shrink-0" />
                <span>
                  Direct customer inquiries per service or product on your listing page
                </span>
              </li>
            </ul>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link href="/dashboard/my-listings">
              <Button
                variant="outline"
                className="h-11 px-5 rounded-xl font-semibold text-xs cursor-pointer"
              >
                Return to My Listings
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const hasActiveFilter =
    Boolean(debouncedSearch) || activeCategory !== "All";

  return (
    <div className="space-y-6">
      {/* Back breadcrumb */}
      <div>
        <Link
          href="/dashboard/my-listings"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-indigo-600 transition-colors cursor-pointer"
        >
          <ArrowLeft size={14} />
          <span>Back to My Listings</span>
        </Link>
      </div>

      {/* Listing Overview Banner */}
      <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-[0_4px_24px_rgba(0,0,0,0.04)] flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-start gap-4">
          {listing.logo ? (
            <div className="relative w-16 h-16 sm:w-18 sm:h-18 rounded-2xl overflow-hidden shrink-0 border border-slate-100 shadow-sm">
              <Image
                src={listing.logo}
                alt={listing.name}
                fill
                className="object-cover"
                unoptimized
              />
            </div>
          ) : (
            <div className="w-16 h-16 sm:w-18 sm:h-18 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center shrink-0 text-indigo-600">
              <Building2 size={26} />
            </div>
          )}

          <div className="space-y-1.5 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <Badge
                variant="amber"
                className="text-[10px] font-extrabold gap-1 px-2.5 py-0.5 rounded-full"
              >
                <Crown size={11} className="fill-amber-500" />
                <span>{listing.plan?.name || "Featured Listing"}</span>
              </Badge>
              <Badge
                variant={isLimitReached ? "rose" : "secondary"}
                className="text-[10px] font-bold px-2.5 py-0.5 rounded-full"
              >
                {totalUsedCount} / {servicesLimit}{` `}Services &amp; Products
              </Badge>
              <span className="text-[11px] font-semibold text-slate-500">
                {listing.category?.name}
                {listing.city?.name ? ` • ${listing.city.name}` : ""}
              </span>
            </div>

            <h1 className="text-lg sm:text-2xl font-bold text-slate-900 tracking-tight truncate">
              {listing.name}
            </h1>

            <p className="text-xs text-slate-500 max-w-xl">
              Manage your services and products catalog. Active items appear
              directly on your business listing with customer inquiry support.
            </p>
          </div>
        </div>

        {/* Add Button */}
        <div className="flex items-center gap-2.5 shrink-0 self-start md:self-center">
          <Button
            type="button"
            onClick={handleOpenAdd}
            disabled={isLimitReached}
            title={
              isLimitReached
                ? `Maximum limit of ${servicesLimit} services & products reached for ${listing.plan?.name}`
                : "Add new service or product"
            }
            className="h-11 px-5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs sm:text-sm shadow-md shadow-indigo-500/20 transition-all flex items-center gap-2 cursor-pointer disabled:opacity-60"
          >
            <Plus size={16} strokeWidth={2.5} />
            <span>
              {isLimitReached
                ? `Limit Reached (${totalUsedCount}/${servicesLimit})`
                : "Add Service / Product"}
            </span>
          </Button>
        </div>
      </div>

      {/* Controls: Category Dropdown & Search Bar */}
      <div className="p-3 sm:p-4 rounded-2xl bg-white border border-slate-200/80 shadow-2xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-4">
          <div className="text-xs font-bold text-slate-700 flex items-center gap-2">
            <Briefcase size={16} className="text-indigo-600" />
            <span>
              Services &amp; Products ({totalUsedCount} / {servicesLimit})
            </span>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full lg:w-auto">
            {/* Category Filter Dropdown (No Label) */}
            <div className="w-full sm:w-56 shrink-0">
              <SelectWithLabel
                options={categoryOptions}
                value={activeCategory}
                onValueChange={(val) => {
                  setActiveCategory(val);
                  setPage(1);
                }}
                placeholder="All Categories"
                triggerClassName="h-10! text-xs font-semibold rounded-xl bg-slate-50/70 border-slate-200 hover:bg-slate-100/60"
              />
            </div>

            {/* Search Bar */}
            <div className="relative w-full sm:w-72">
              <Search
                size={14}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
              />
              <Input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setPage(1);
                }}
                placeholder="Search services & products..."
                className="pl-9.5 pr-8 h-10 text-xs rounded-xl bg-slate-50/60 border-slate-200/90 focus-visible:bg-white focus-visible:ring-indigo-600/30 placeholder:text-slate-400"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setPage(1);
                  }}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer p-0.5"
                >
                  <X size={13} />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Table or Empty State */}
      {items.length === 0 && !isServicesLoading && !hasActiveFilter ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-slate-200/80 space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center mx-auto text-indigo-600">
            <Briefcase size={26} />
          </div>
          <div className="space-y-1 max-w-md mx-auto">
            <h3 className="font-bold text-slate-900 text-base">
              No Services or Products Added Yet
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Add up to {servicesLimit} services &amp; products to showcase on
              your business listing page. Customers will be able to inquire
              directly about each item.
            </p>
          </div>
          <Button
            type="button"
            onClick={handleOpenAdd}
            className="h-10 px-5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-sm cursor-pointer"
          >
            <Plus size={14} className="mr-1" /> Add Service / Product
          </Button>
        </div>
      ) : (
        <ListingServicesTable
          items={items}
          isLoading={isServicesLoading}
          total={total}
          currentPage={page}
          pageLimit={pageLimit}
          onPageChange={setPage}
          hasActiveFilter={hasActiveFilter}
          togglingId={togglingId}
          onEdit={handleOpenEdit}
          onDelete={(item) => setDeletingItem(item)}
          onToggleActive={handleToggleActive}
        />
      )}

      {/* Add / Edit Modal */}
      <ManageServiceModal
        open={isModalOpen}
        onOpenChange={(open) => {
          if (!isSubmitting) {
            setIsModalOpen(open);
            if (!open) {
              setSelectedImageFile(null);
              setEditingItem(null);
            }
          }
        }}
        editingItem={editingItem}
        selectedFile={selectedImageFile}
        onFileSelect={setSelectedImageFile}
        suggestedCategories={suggestedCategories}
        isSubmitting={isSubmitting}
        onSave={handleSaveItem}
      />

      {/* Delete Confirmation AlertModal */}
      <AlertModal
        open={Boolean(deletingItem)}
        onOpenChange={(open) => {
          if (!isDeleting && !open) {
            setDeletingItem(null);
          }
        }}
        isLoading={isDeleting}
        title="Delete Service / Product"
        description={`Are you sure you want to permanently delete "${deletingItem?.name}"? Customers will no longer see this service or product on your listing page.`}
        confirmLabel={isDeleting ? "Deleting..." : "Delete"}
        confirmVariant="destructive"
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
}

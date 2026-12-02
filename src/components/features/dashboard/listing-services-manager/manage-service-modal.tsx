"use client";

import {
  ImageUpload,
  InputWithLabel,
  Modal,
  TextareaWithLabel,
} from "@/components/common";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  serviceProductFormSchema,
  type ServiceProductFormValues,
} from "@/schemas";
import type { ListingServiceProductData } from "@/services/services-products";
import { zodResolver } from "@hookform/resolvers/zod";
import { Briefcase, Loader2, Sparkles, Tag } from "lucide-react";
import { useEffect } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";

interface ManageServiceModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingItem?: ListingServiceProductData | null;
  selectedFile: File | null;
  onFileSelect: (file: File | null) => void;
  suggestedCategories?: string[];
  isSubmitting?: boolean;
  onSave: (data: ServiceProductFormValues, imageFile: File | null) => void;
}

export function ManageServiceModal({
  open,
  onOpenChange,
  editingItem,
  selectedFile,
  onFileSelect,
  suggestedCategories = [],
  isSubmitting = false,
  onSave,
}: ManageServiceModalProps) {
  const isEditing = Boolean(editingItem);

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<ServiceProductFormValues>({
    resolver: zodResolver(serviceProductFormSchema),
    defaultValues: {
      name: "",
      category: "",
      price: "",
      description: "",
      image: "",
      popular: false,
      isActive: true,
    },
  });

  const currentCategory = useWatch({ control, name: "category" });
  const defaultSuggestedCategory = suggestedCategories[0] || "";

  useEffect(() => {
    if (editingItem) {
      reset({
        name: editingItem.name || "",
        category: editingItem.category || "",
        price:
          editingItem.price !== null && editingItem.price !== undefined
            ? String(editingItem.price)
            : "",
        description: editingItem.description || "",
        image: editingItem.image || "",
        popular: Boolean(editingItem.popular),
        isActive: editingItem.status === "Active",
      });
    } else if (open) {
      reset({
        name: "",
        category: defaultSuggestedCategory,
        price: "",
        description: "",
        image: "",
        popular: false,
        isActive: true,
      });
    }
  }, [editingItem, open, reset, defaultSuggestedCategory]);

  const handleModalOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      onFileSelect(null);
    }
    onOpenChange(nextOpen);
  };

  const onSubmit = (data: ServiceProductFormValues) => {
    onSave(data, selectedFile);
  };

  return (
    <Modal
      open={open}
      onOpenChange={handleModalOpenChange}
      maxWidth="sm:max-w-xl"
      title={isEditing ? "Edit Service / Product" : "Add New Service / Product"}
      description={
        isEditing
          ? "Update details, pricing, photo, and visibility for this service or product."
          : "Add a service or product to showcase on your business listing."
      }
      headerIcon={<Briefcase className="size-5" />}
      asForm={true}
      onSubmit={handleSubmit(onSubmit)}
      footer={
        <div className="flex items-center justify-end gap-2.5 w-full">
          <Button
            type="button"
            variant="outline"
            disabled={isSubmitting}
            onClick={() => handleModalOpenChange(false)}
            className="h-10 px-4 rounded-[10px] text-xs font-semibold border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={isSubmitting}
            className="h-10 px-5 rounded-[10px] bg-[#5c67f2] hover:bg-[#4f59e0] text-white text-xs font-semibold shadow-md shadow-indigo-600/20 cursor-pointer flex items-center gap-1.5 transition-all"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Saving...</span>
              </>
            ) : isEditing ? (
              <span>Save Changes</span>
            ) : (
              <span>Add Service / Product</span>
            )}
          </Button>
        </div>
      }
    >
      <div className="space-y-4.5 py-1">
        {/* Service / Product Name */}
        <Controller
          name="name"
          control={control}
          render={({ field }) => (
            <InputWithLabel
              label="Service / Product Name"
              placeholder="e.g. Custom Web Application, Deluxe Suite, Legal Advisory..."
              value={field.value}
              onChange={field.onChange}
              error={errors.name?.message}
              disabled={isSubmitting}
            />
          )}
        />

        {/* Category + Quick Suggestions */}
        <div className="space-y-2">
          <Controller
            name="category"
            control={control}
            render={({ field }) => (
              <InputWithLabel
                label="Category"
                placeholder="e.g. Web Development, Consultation, Packages..."
                value={field.value}
                onChange={field.onChange}
                error={errors.category?.message}
                disabled={isSubmitting}
              />
            )}
          />

          {suggestedCategories.length > 0 && (
            <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
              <span className="text-[11px] text-slate-400 font-medium flex items-center gap-1">
                <Tag size={10} /> Suggestions:
              </span>
              {suggestedCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  disabled={isSubmitting}
                  onClick={() =>
                    setValue("category", cat, { shouldValidate: true })
                  }
                  className={`text-[10px] font-semibold px-2 py-0.5 rounded-md border transition-all cursor-pointer ${
                    currentCategory === cat
                      ? "bg-indigo-50 text-indigo-700 border-indigo-200"
                      : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Price */}
        <Controller
          name="price"
          control={control}
          render={({ field }) => (
            <InputWithLabel
              label="Price (₹ INR)"
              type="text"
              inputMode="numeric"
              placeholder="e.g. 25000 (Enter 0 for Free)"
              value={field.value}
              onChange={(e) => {
                const value = e.target.value.replace(/[^0-9]/g, "");
                field.onChange(value);
              }}
              error={errors.price?.message}
              disabled={isSubmitting}
            />
          )}
        />

        {/* Service / Product Image Upload */}
        <Controller
          name="image"
          control={control}
          render={({ field }) => (
            <ImageUpload
              id="service-product-image"
              label="Service / Product Image"
              value={field.value || ""}
              onChange={field.onChange}
              onFileSelect={onFileSelect}
              onBlur={field.onBlur}
              error={errors.image?.message}
              disabled={isSubmitting}
              maxSizeMB={5}
              description="SVG, PNG, JPG or WEBP (max. 5MB)."
            />
          )}
        />

        {/* Short Description */}
        <Controller
          name="description"
          control={control}
          render={({ field }) => (
            <TextareaWithLabel
              label="Short Description"
              placeholder="Briefly describe what this service or product includes (features, duration, specifications)..."
              value={field.value}
              onChange={field.onChange}
              error={errors.description?.message}
              disabled={isSubmitting}
              className="resize-none text-xs sm:text-sm"
            />
          )}
        />

        {/* Status Toggle */}
        <div className="flex items-center justify-between p-3.5 rounded-xl border border-slate-200/80 bg-slate-50/70">
          <div className="space-y-0.5">
            <span className="text-xs font-bold text-slate-900 block">
              Status
            </span>
            <span className="text-[11px] text-slate-500 block">
              Visible to customers on your public listing details page when active.
            </span>
          </div>
          <Controller
            name="isActive"
            control={control}
            render={({ field }) => (
              <Switch
                checked={field.value}
                onCheckedChange={field.onChange}
                disabled={isSubmitting}
              />
            )}
          />
        </div>

        {/* Popular Toggle */}
        <div className="flex items-center justify-between p-3.5 rounded-xl border border-slate-200/80 bg-slate-50/70">
          <div className="space-y-0.5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
              <Sparkles className="size-3.5 text-amber-500" />
              <span>Mark as Popular</span>
            </div>
            <span className="text-[11px] text-slate-500 block">
              Showcases a special highlight badge on your listing.
            </span>
          </div>
          <Controller
            name="popular"
            control={control}
            render={({ field }) => (
              <Switch
                checked={field.value}
                onCheckedChange={field.onChange}
                disabled={isSubmitting}
              />
            )}
          />
        </div>
      </div>
    </Modal>
  );
}

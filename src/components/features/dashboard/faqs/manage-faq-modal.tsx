"use client";

import {
  InputWithLabel,
  Modal,
  SelectWithLabel,
  TextareaWithLabel,
} from "@/components/common";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { faqFormSchema, type FaqFormValues } from "@/schemas";
import type { ListingFaqWithListing } from "@/services/faq";
import type { ListingWithRelations } from "@/services/listing";
import { zodResolver } from "@hookform/resolvers/zod";
import { HelpCircle, Loader2 } from "lucide-react";
import { useEffect, useMemo } from "react";
import { Controller, useForm } from "react-hook-form";

interface ManageFaqModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingFaq?: ListingFaqWithListing | null;
  listings: ListingWithRelations[];
  defaultListingId?: string;
  isSubmitting?: boolean;
  onSave: (data: FaqFormValues) => void;
}

export function ManageFaqModal({
  open,
  onOpenChange,
  editingFaq,
  listings,
  defaultListingId,
  isSubmitting = false,
  onSave,
}: ManageFaqModalProps) {
  const isEditing = Boolean(editingFaq);

  const fallbackListingId =
    editingFaq?.listing_id ||
    (defaultListingId && defaultListingId !== "All" ? defaultListingId : "") ||
    listings[0]?.id ||
    "";

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FaqFormValues>({
    resolver: zodResolver(faqFormSchema),
    defaultValues: {
      listingId: fallbackListingId,
      question: "",
      answer: "",
      isActive: true,
    },
  });

  useEffect(() => {
    if (editingFaq) {
      reset({
        listingId: editingFaq.listing_id,
        question: editingFaq.question,
        answer: editingFaq.answer,
        isActive: editingFaq.status === "Active",
      });
    } else if (open) {
      reset({
        listingId: fallbackListingId,
        question: "",
        answer: "",
        isActive: true,
      });
    }
  }, [editingFaq, defaultListingId, fallbackListingId, reset, open]);

  const onSubmit = (data: FaqFormValues) => {
    onSave(data);
  };

  const listingOptions = useMemo(() => {
    const opts = listings.map((l) => ({
      value: l.id,
      label: l.name,
    }));
    if (
      editingFaq?.listing &&
      !opts.some((o) => o.value === editingFaq.listing_id)
    ) {
      opts.unshift({
        value: editingFaq.listing_id,
        label: editingFaq.listing.name,
      });
    }
    return opts;
  }, [listings, editingFaq]);

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      maxWidth="sm:max-w-xl"
      title={isEditing ? "Edit Custom FAQ" : "Add New Custom FAQ"}
      description={
        isEditing
          ? "Update question and answer for this listing."
          : "Add frequently asked questions for your approved business listing."
      }
      headerIcon={<HelpCircle className="size-5" />}
      asForm={true}
      onSubmit={handleSubmit(onSubmit)}
      footer={
        <div className="flex items-center justify-end gap-2.5 w-full">
          <Button
            type="button"
            variant="outline"
            disabled={isSubmitting}
            onClick={() => onOpenChange(false)}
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
              <span>Add FAQ</span>
            )}
          </Button>
        </div>
      }
    >
      <div className="space-y-4.5 py-1">
        {/* Listing Selection */}
        <Controller
          name="listingId"
          control={control}
          render={({ field }) => (
            <SelectWithLabel
              label="Target Business Listing"
              placeholder="Select approved business..."
              options={listingOptions}
              value={field.value}
              onValueChange={field.onChange}
              error={errors.listingId?.message}
              disabled={isEditing || isSubmitting}
            />
          )}
        />

        {/* Question */}
        <Controller
          name="question"
          control={control}
          render={({ field }) => (
            <InputWithLabel
              label="Question"
              placeholder="e.g. What are your opening and closing hours?"
              value={field.value}
              onChange={field.onChange}
              error={errors.question?.message}
              disabled={isSubmitting}
            />
          )}
        />

        {/* Answer */}
        <Controller
          name="answer"
          control={control}
          render={({ field }) => (
            <TextareaWithLabel
              label="Answer"
              placeholder="Provide a clear, detailed, and accurate answer for visitors..."
              rows={4}
              value={field.value}
              onChange={field.onChange}
              error={errors.answer?.message}
              disabled={isSubmitting}
              className="resize-none text-xs sm:text-sm"
            />
          )}
        />

        {/* Visibility Toggle */}
        <div className="flex items-center justify-between p-3.5 rounded-xl border border-slate-200/80 bg-slate-50/50">
          <div className="space-y-0.5">
            <span className="text-xs font-bold text-slate-900 block">
              Status
            </span>
            <span className="text-[11px] text-slate-500 block">
              Keep active so it becomes visible once approved.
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
      </div>
    </Modal>
  );
}

"use client";

import { Modal } from "@/components/common/modal";
import { TextareaWithLabel } from "@/components/common/textarea-with-label";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { listingReviewSchema, type ListingReviewFormValues } from "@/schemas";
import {
  useCreateReview,
  useCurrentUser,
  useUpdateReview,
  type ListingReviewWithRelations,
} from "@/services";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Send, Star } from "lucide-react";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";

interface ListingReviewModalProps {
  listingId: string;
  listingName: string;
  existingReview?: ListingReviewWithRelations | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const RATING_LABELS: Record<number, string> = {
  1: "Poor",
  2: "Fair",
  3: "Good",
  4: "Very Good",
  5: "Excellent",
};

export function ListingReviewModal({
  listingId,
  listingName,
  existingReview,
  open,
  onOpenChange,
}: ListingReviewModalProps) {
  const [hoveredRating, setHoveredRating] = useState<number>(0);

  const isEditMode = Boolean(existingReview);
  const { data: currentUser } = useCurrentUser();
  const { mutate: createReview, isPending: isCreating } = useCreateReview();
  const { mutate: updateReview, isPending: isUpdating } = useUpdateReview();
  const isPending = isCreating || isUpdating;

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ListingReviewFormValues>({
    resolver: zodResolver(listingReviewSchema),
    defaultValues: {
      rating: existingReview?.rating ?? 0,
      comment: existingReview?.comment ?? "",
    },
  });

  useEffect(() => {
    if (open) {
      reset({
        rating: existingReview?.rating ?? 0,
        comment: existingReview?.comment ?? "",
      });
      setHoveredRating(0);
    }
  }, [open, existingReview, reset]);

  const handleClose = () => {
    if (isPending) return;
    reset();
    onOpenChange(false);
  };

  const onSubmit = (data: ListingReviewFormValues) => {
    if (!currentUser?.id) return;

    if (existingReview) {
      updateReview(
        {
          id: existingReview.id,
          user_id: currentUser.id,
          ...data,
        },
        {
          onSuccess: () => {
            reset();
            onOpenChange(false);
          },
        }
      );
    } else {
      createReview(
        {
          listing_id: listingId,
          user_id: currentUser.id,
          ...data,
        },
        {
          onSuccess: () => {
            reset();
            onOpenChange(false);
          },
        }
      );
    }
  };

  return (
    <Modal
      open={open}
      onOpenChange={(val) => {
        if (!isPending) onOpenChange(val);
      }}
      maxWidth="sm:max-w-lg"
      title={isEditMode ? "Edit Your Review" : "Write a Review"}
      description={`Share your honest feedback about ${listingName}.`}
      headerIcon={
        <span className="size-6.75 flex justify-center items-cente">
          <Star className="fill-amber-400" strokeOpacity={0} />
        </span>
      }
      asForm={true}
      onSubmit={handleSubmit(onSubmit)}
      footer={
        <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end w-full gap-2 sm:gap-2.5">
          <Button
            type="button"
            variant="outline"
            disabled={isPending}
            onClick={handleClose}
            className="w-full sm:w-auto h-9 sm:h-10 px-4 rounded-[10px] text-xs sm:text-sm font-semibold cursor-pointer"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={isPending}
            className="w-full sm:w-auto h-9 sm:h-10 px-5 rounded-[10px] bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs sm:text-sm shadow-xs transition-all cursor-pointer flex items-center justify-center gap-1.5"
          >
            {isPending ? (
              <>
                <Loader2 size={14} className="animate-spin text-white" />
                <span>{isEditMode ? "Updating..." : "Submitting..."}</span>
              </>
            ) : (
              <>
                <Send size={14} />
                <span>{isEditMode ? "Update Review" : "Submit Review"}</span>
              </>
            )}
          </Button>
        </div>
      }
    >
      <div className="space-y-4 py-1">
        {/* Interactive Star Rating */}
        <Controller
          name="rating"
          control={control}
          render={({ field }) => {
            const activeRating = hoveredRating || field.value;
            return (
              <div className="space-y-2">
                <label className="text-xs sm:text-sm font-bold text-slate-700 block">
                  Your Rating
                </label>
                <div className="flex items-center justify-between gap-3 p-3 rounded-md border border-slate-200">
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        disabled={isPending}
                        onMouseEnter={() => setHoveredRating(star)}
                        onMouseLeave={() => setHoveredRating(0)}
                        onClick={() => field.onChange(star)}
                        className="p-1 rounded-md hover:scale-110 transition-transform cursor-pointer focus:outline-none"
                        aria-label={`Rate ${star} stars`}
                      >
                        <Star
                          size={24}
                          className={cn(
                            "transition-colors",
                            star <= activeRating
                              ? "fill-amber-400 text-amber-400"
                              : "fill-slate-200 text-slate-200"
                          )}
                        />
                      </button>
                    ))}
                  </div>

                  {activeRating > 0 && RATING_LABELS[activeRating] && (
                    <span className="text-xs font-bold text-amber-700 bg-amber-50 border border-amber-200/80 px-2.5 py-1 rounded-lg">
                      {RATING_LABELS[activeRating]}
                    </span>
                  )}
                </div>
                {errors.rating && (
                  <p className="text-sm text-destructive">{errors.rating.message}</p>
                )}
              </div>
            );
          }}
        />

        {/* Review Comment */}
        <Controller
          name="comment"
          control={control}
          render={({ field }) => (
            <TextareaWithLabel
              id="review-comment"
              label="Your Review"
              placeholder="Share details of your experience with this business..."
              error={errors.comment?.message}
              disabled={isPending}
              {...field}
            />
          )}
        />
      </div>
    </Modal>
  );
}

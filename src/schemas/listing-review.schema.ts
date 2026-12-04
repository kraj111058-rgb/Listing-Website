import { z } from "zod";

export const listingReviewSchema = z.object({
  rating: z
    .number()
    .int()
    .min(1, "Please select a rating between 1 and 5 stars")
    .max(5, "Rating cannot exceed 5 stars"),
  comment: z
    .string()
    .trim()
    .min(5, "Review must be at least 5 characters")
    .max(1000, "Review must be less than 1000 characters"),
});

export type ListingReviewFormValues = z.infer<typeof listingReviewSchema>;

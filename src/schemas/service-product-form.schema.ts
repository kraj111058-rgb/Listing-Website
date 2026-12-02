import { z } from "zod";

export const serviceProductFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Service / Product name is required.")
    .min(2, "Name must be at least 2 characters.")
    .max(120, "Name cannot exceed 120 characters."),
  category: z
    .string()
    .trim()
    .min(1, "Category is required.")
    .min(2, "Category must be at least 2 characters.")
    .max(60, "Category cannot exceed 60 characters."),
  price: z
    .string()
    .trim()
    .min(1, "Price is required.")
    .refine(
      (val) => {
        const num = Number(val);
        return !Number.isNaN(num) && num >= 0 && num <= 100000000;
      },
      { message: "Please enter a valid positive price (or 0 for Free)." }
    ),
  description: z
    .string()
    .trim()
    .min(1, "Description is required.")
    .min(5, "Description must be at least 5 characters.")
    .max(600, "Description cannot exceed 600 characters."),
  image: z
    .string()
    .trim()
    .min(1, "Service / Product image is required."),
  popular: z.boolean(),
  isActive: z.boolean(),
});

export type ServiceProductFormValues = z.infer<typeof serviceProductFormSchema>;

import { z } from "zod";

export const customPaymentSchema = z.object({
  transaction_id: z
    .string()
    .trim()
    .min(1, "UTR / Reference ID is required")
    .regex(/^[0-9]{12}$/, "Please enter a valid UTR / Reference ID (at least 12 digits)"),
  payment_screenshot: z.string().optional(),
});

export type CustomPaymentFormValues = z.infer<typeof customPaymentSchema>;

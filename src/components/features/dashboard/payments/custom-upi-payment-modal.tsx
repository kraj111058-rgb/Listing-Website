"use client";

import {
  AlertModal,
  ImageUpload,
  InputWithLabel,
  Loader,
} from "@/components/common";
import { Button } from "@/components/ui/button";
import { ListingPlanTier, PaymentType } from "@/enums";
import { cn } from "@/lib/utils";
import { customPaymentSchema, type CustomPaymentFormValues } from "@/schemas";
import { zodResolver } from "@hookform/resolvers/zod";
import { toPng } from "html-to-image";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  CircleAlert,
  Download,
  ShieldCheck,
} from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import DownloadQrCard from "./qr-card-download";

const UPI_ID = process.env.NEXT_PUBLIC_UPI_PAYEE_NAME!;

function getQrCodeImage(amount: number): string {
  if (Number(amount) >= 499) {
    return "/images/upi-qr-onelisty-499.png"; // upi-qr-onelisty-1.png
  }
  return "/images/upi-qr-onelisty-199.png"; // upi-qr-onelisty-1.png 
}

export interface CustomUpiPaymentModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  listingName: string;
  planName: string;
  planTier: typeof ListingPlanTier.FEATURED | typeof ListingPlanTier.FEATURED_PRO;
  amount: number;
  durationLabel?: string;
  paymentType?: PaymentType;
  isSubmitting?: boolean;
  onSubmitPayment: (
    values: CustomPaymentFormValues,
    screenshotFile: File | null
  ) => void;
}

export function CustomUpiPaymentModal({
  open,
  listingName,
  planName,
  amount,
  durationLabel = "3 Months",
  isSubmitting = false,
  onSubmitPayment,
}: CustomUpiPaymentModalProps) {
  const [step, setStep] = useState<1 | 2>(1);
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [screenshotFile, setScreenshotFile] = useState<File | null>(null);

  const [isDownloadingQr, setIsDownloadingQr] = useState(false);
  const qrCardRef = useRef<HTMLDivElement | null>(null);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CustomPaymentFormValues>({
    resolver: zodResolver(customPaymentSchema),
    defaultValues: {
      transaction_id: "",
      payment_screenshot: "",
    },
  });

  useEffect(() => {
    if (open) {
      setStep(1);
      setCopiedUpi(false);
      setScreenshotFile(null);
      reset({
        transaction_id: "",
        payment_screenshot: "",
      });
    }
  }, [open, reset]);

  const qrImageSrc = getQrCodeImage(amount);

  const handleCopyUpi = async () => {
    try {
      await navigator.clipboard.writeText(UPI_ID);
      setCopiedUpi(true);
      setTimeout(() => setCopiedUpi(false), 1500);
    } catch {
      // Fallback ignored if clipboard is unavailable
    }
  };

  const handleDownloadQr = async () => {
    if (!qrCardRef.current || isDownloadingQr) return;

    try {
      setIsDownloadingQr(true);

      const dataUrl = await toPng(qrCardRef.current, {
        width: 512,
        height: 683,
        pixelRatio: 2, // Exports crisp 1024x1366 retina PNG
        cacheBust: true,
      });

      const link = document.createElement("a");
      link.download = `onelisty-upi-qr-${Number(amount)}.png`;
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch {
      // Fallback to direct QR image if capture fails
      const link = document.createElement("a");
      link.href = qrImageSrc;
      link.download = `onelisty-upi-qr-${Number(amount)}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } finally {
      setIsDownloadingQr(false);
    }
  };

  const handleFormSubmit = (values: CustomPaymentFormValues) => {
    onSubmitPayment(values, screenshotFile);
  };

  return (
    <>
      <AlertModal
        open={open}
        onOpenChange={() => { }}
        title={step === 1 ? "OneListy Checkout" : "Verify UPI Transaction"}
        onConfirm={() => { }}
        hideHeader
        hideFooter
        isLoading={isSubmitting}
        contentClassName="bg-white! p-0! border-0! rounded-xl! overflow-hidden! max-w-[calc(100%-2rem)]! sm:max-w-xl! w-full! gap-0!"
        bodyClassName="p-0! min-w-0!"
      >
        <div className="flex flex-col max-h-[calc(100dvh-1rem)] min-w-0 w-full">
          {/* Branded Merchant Header */}
          <div className="shrink-0 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 px-4 sm:px-5 py-4 text-white">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10.75 h-10.75 rounded-lg bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5.75 h-5.75 text-indigo-300" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-base font-bold tracking-tight text-white">
                      {step === 1
                        ? "OneListy Checkout"
                        : "Verify UPI Transaction"}
                    </span>
                    <span
                      className={cn(
                        "px-2 py-0.5 rounded text-xs font-semibold border",
                        step === 1
                          ? "bg-emerald-500/20 text-emerald-300 border-emerald-400/20"
                          : "bg-indigo-500/25 text-indigo-200 border-indigo-400/20"
                      )}
                    >
                      {step === 1 ? "Verified" : "Step 2/2"}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 mt-0.75">
                    {step === 1
                      ? "Complete UPI payment to activate plan"
                      : "Submit your UTR to confirm payment"}
                  </p>
                </div>
              </div>
            </div>

            {/* Listing Name + Plan + Amount Strip */}
            <div className="mt-4.5! pt-3.5! border-t border-white/30 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[11px] uppercase tracking-wider text-indigo-300 font-semibold">
                  Listing &amp; Plan
                </p>
                <p className="text-sm font-semibold text-white truncate mt-0.5">
                  {listingName}
                </p>
                <p className="text-xs text-slate-300 truncate">
                  {planName} • {durationLabel}
                </p>
              </div>
              <div className="text-right shrink-0">
                <p className="text-[11px] uppercase tracking-wider text-slate-400 font-medium">
                  {step === 1 ? "Payable" : "Amount Paid"}
                </p>
                <span className="text-2xl font-semibold tracking-wider text-white">
                  ₹{Number(amount)}
                </span>
              </div>
            </div>
          </div>

          {/* Scrollable Middle Area (Stepper + Step Content) */}
          <div className="flex-1 min-h-0 overflow-y-auto">
            {/* Bordered Inset Stepper */}
            <div className="mx-4 sm:mx-5 mt-3.5 mb-1 px-3 sm:px-3.5 py-2.5 rounded-lg border border-slate-200 bg-slate-50/70 flex items-center gap-2 sm:gap-2.5 text-[13px] font-semibold">
              <div
                className={cn(
                  "flex items-center gap-2 shrink-0",
                  step === 1 ? "text-indigo-600" : "text-emerald-600"
                )}
              >
                <span
                  className={cn(
                    "w-5.5 h-5.5 rounded-full flex items-center justify-center text-xs",
                    step === 1
                      ? "bg-indigo-600 text-white"
                      : "bg-emerald-100 text-emerald-700"
                  )}
                >
                  {step > 1 ? "✓" : "1"}
                </span>
                <span>Scan &amp; Pay</span>
              </div>
              <div
                className={cn(
                  "flex-1 h-0.5 rounded-full",
                  step === 2 ? "bg-indigo-600" : "bg-slate-200"
                )}
              />
              <div
                className={cn(
                  "flex items-center gap-2 shrink-0",
                  step === 2 ? "text-indigo-600" : "text-slate-400"
                )}
              >
                <span
                  className={cn(
                    "w-5.5 h-5.5 rounded-full flex items-center justify-center text-xs",
                    step === 2
                      ? "bg-indigo-600 text-white"
                      : "bg-white border border-slate-200 text-slate-500"
                  )}
                >
                  2
                </span>
                <span>Verify UTR</span>
              </div>
            </div>

            {/* STEP 1: Scan & Pay */}
            {step === 1 ? (
              <>
                <div className="px-4 sm:px-5 py-3.5 flex flex-col items-center text-center">
                  {/* Protected QR Image */}
                  <div
                    onContextMenu={(e) => e.preventDefault()}
                    className="p-0.5 rounded-lg border border-slate-200 bg-white shadow-xs mb-3 select-none"
                  >
                    <div className="pointer-events-none select-none">
                      <Image
                        src={qrImageSrc}
                        alt={`UPI QR Code for ₹${amount}`}
                        width={172}
                        height={172}
                        draggable={false}
                        className="w-43 h-43 object-contain select-none pointer-events-none"
                      />
                    </div>
                  </div>

                  <p className="text-sm font-semibold text-slate-800 mb-2.5">
                    Scan and pay with any UPI app
                  </p>

                  {/* Authentic UPI App Brand Badges */}
                  <div className="flex flex-wrap items-center justify-center gap-2 mb-3.5">
                    {/* Google Pay */}
                    <span className="inline-flex items-center gap-1.25 px-2.5 py-1.5 rounded-md bg-slate-50 border border-slate-200/80 text-sm font-medium text-slate-700 leading-none">
                      <svg className="w-4.75 h-4.75 shrink-0" viewBox="0 0 24 24" fill="none">
                        <path
                          d="M12.2 10.6v3.1h4.4c-.2 1.1-.8 2-1.7 2.6l2.7 2.1c1.6-1.5 2.5-3.6 2.5-6.2 0-.6-.1-1.1-.2-1.6h-7.7z"
                          fill="#4285F4"
                        />
                        <path
                          d="M12.2 20.5c2.3 0 4.2-.8 5.6-2.1l-2.7-2.1c-.8.5-1.7.8-2.9.8-2.2 0-4.1-1.5-4.8-3.5H4.6v2.2c1.4 2.8 4.3 4.7 7.6 4.7z"
                          fill="#34A853"
                        />
                        <path
                          d="M7.4 13.6c-.2-.5-.3-1.1-.3-1.6s.1-1.1.3-1.6V8.2H4.6C4 9.3 3.7 10.6 3.7 12s.3 2.7.9 3.8l2.8-2.2z"
                          fill="#FBBC05"
                        />
                        <path
                          d="M12.2 6.9c1.2 0 2.4.4 3.3 1.3l2.4-2.4C16.4 4.3 14.5 3.5 12.2 3.5c-3.3 0-6.2 1.9-7.6 4.7l2.8 2.2c.7-2 2.6-3.5 4.8-3.5z"
                          fill="#EA4335"
                        />
                      </svg>
                      <span>GPay</span>
                    </span>

                    {/* PhonePe */}
                    <span className="inline-flex items-center gap-1.25 px-2.5 py-1.5 rounded-md bg-slate-50 border border-slate-200/80 text-sm font-medium text-slate-700 leading-none">
                      <svg className="w-4.75 h-4.75 shrink-0" viewBox="0 0 24 24">
                        <circle cx="12" cy="12" r="11" fill="#5F259F" />
                        <text
                          x="12"
                          y="16"
                          textAnchor="middle"
                          fill="#FFFFFF"
                          fontSize="11.5"
                          fontWeight="700"
                          fontFamily="sans-serif"
                        >
                          पे
                        </text>
                      </svg>
                      <span>PhonePe</span>
                    </span>

                    {/* Paytm */}
                    <span className="inline-flex items-center gap-1.25 px-2.5 py-1.5 rounded-md bg-slate-50 border border-slate-200/80 text-sm font-medium text-slate-700 leading-none">
                      <svg className="w-5 h-3.5 shrink-0" viewBox="0 0 36 16">
                        <rect width="36" height="16" rx="3" fill="#002970" />
                        <text
                          x="10.5"
                          y="11.5"
                          textAnchor="middle"
                          fill="#FFFFFF"
                          fontSize="8.5"
                          fontWeight="800"
                          fontFamily="Inter, sans-serif"
                        >
                          Pay
                        </text>
                        <text
                          x="26.5"
                          y="11.5"
                          textAnchor="middle"
                          fill="#00BAF2"
                          fontSize="8.5"
                          fontWeight="800"
                          fontFamily="Inter, sans-serif"
                        >
                          tm
                        </text>
                      </svg>
                      <span>Paytm</span>
                    </span>

                    {/* BHIM */}
                    <span className="inline-flex items-center gap-1.25 px-2.5 py-1.5 rounded-md bg-slate-50 border border-slate-200/80 text-sm font-medium text-slate-700 leading-none">
                      <svg className="w-4.75 h-4.75 shrink-0" viewBox="0 0 24 24">
                        <polygon points="4,4 12,12 4,20 8,20 16,12 8,4" fill="#F37021" />
                        <polygon points="11,4 19,12 11,20 15,20 23,12 15,4" fill="#008C45" />
                      </svg>
                      <span>BHIM</span>
                    </span>
                  </div>

                  {/* VPA Copy + Download QR */}
                  <div className="w-full flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleCopyUpi}
                      className="flex-1 h-auto px-3 py-2.5 bg-slate-50 hover:bg-slate-100 flex items-center justify-between gap-2 font-normal transition-colors cursor-pointer min-w-0"
                    >
                      <span className="text-slate-500 truncate">
                        UPI ID:{" "}
                        <strong className="text-slate-900 font-semibold font-mono">
                          {UPI_ID}
                        </strong>
                      </span>
                      <span
                        className={cn(
                          "text-xs font-semibold shrink-0",
                          copiedUpi ? "text-emerald-600" : "text-indigo-600"
                        )}
                      >
                        {copiedUpi ? "Copied!" : "Copy"}
                      </span>
                    </Button>

                    <Button
                      type="button"
                      variant="outline"
                      disabled={isDownloadingQr}
                      onClick={handleDownloadQr}
                      className="h-auto px-3.5 py-2.5 bg-slate-50 hover:bg-slate-100 font-semibold shrink-0 inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60"
                    >
                      {isDownloadingQr ? (
                        <>
                          <Loader inline size="sm" />
                          <span>Generating...</span>
                        </>
                      ) : (
                        <>
                          <Download className="w-4 h-4" />
                          <span>Download QR</span>
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </>
            ) : (
              <form id="upi-payment-form" onSubmit={handleSubmit(handleFormSubmit)}>
                {/* Verification Form */}
                <div className="px-4 sm:px-5 py-3.5 space-y-3.5">
                  {/* UTR Info Box */}
                  <div className="p-3 rounded-lg bg-amber-50 border border-amber-200/80 flex items-start gap-2.5">
                    <CircleAlert className="w-4.75 h-4.75 text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs sm:text-sm font-semibold text-amber-900">
                        Where to find your UTR / Reference ID?
                      </p>
                      <p className="text-xs text-amber-800/90 mt-0.5 leading-relaxed font-medium">
                        Open your UPI app transaction details and copy the{" "}
                        <strong>12-digit UTR / UPI Reference ID</strong> (e.g.{" "}
                        434219876543). You can also attach the payment screenshot
                        below.
                      </p>
                    </div>
                  </div>

                  {/* UTR Input */}
                  <Controller
                    name="transaction_id"
                    control={control}
                    render={({ field }) => (
                      <InputWithLabel
                        id="utrInput"
                        type="tel"
                        label="12-Digit UTR / Reference ID"
                        placeholder="ex. 434219876543"
                        error={errors.transaction_id?.message}
                        disabled={isSubmitting}
                        {...field}
                        onChange={(e) => {
                          const value = e.target.value.replace(/[^0-9]/g, "");
                          field.onChange(value);
                        }}
                      />
                    )}
                  />

                  {/* Payment Screenshot Upload */}
                  <Controller
                    name="payment_screenshot"
                    control={control}
                    render={({ field, fieldState: { error } }) => (
                      <ImageUpload
                        id="payment-screenshot-upload"
                        label="Payment Screenshot (Optional)"
                        value={field.value || ""}
                        onChange={field.onChange}
                        onFileSelect={setScreenshotFile}
                        error={error?.message}
                        maxSizeMB={5}
                        disabled={isSubmitting}
                        description="PNG, JPG or WEBP (max 5MB)"
                      />
                    )}
                  />
                </div>
              </form>
            )}
          </div>

          {/* Fixed Action Footer + Verified status strip */}
          {step === 1 ? (
            <div className="shrink-0 px-4 sm:px-5 pt-3.5 pb-4 bg-slate-50 border-t border-slate-200 space-y-3">
              <div className="flex justify-end">
                <Button
                  type="button"
                  variant="default"
                  onClick={() => setStep(2)}
                  className="w-full sm:w-auto h-auto py-2.5 px-4 inline-flex items-center justify-center gap-1.75 whitespace-normal text-center cursor-pointer"
                >
                  <span>I&apos;ve Completed Payment — Enter UTR</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </Button>
              </div>
              <div className="flex items-center justify-center gap-1.5 text-slate-500 lg:pt-3 text-center">
                <ShieldCheck className="size-4.75! text-emerald-600 shrink-0" />
                <span className="text-xs!">
                  Verified &amp; activated within 24 hours of UTR submission
                </span>
              </div>
            </div>
          ) : (
            <div className="shrink-0 px-4 sm:px-5 pt-3.5 pb-4 bg-slate-50 border-t border-slate-200 space-y-3">
              <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-2.5 sm:gap-3">
                <Button
                  type="button"
                  variant="outline"
                  disabled={isSubmitting}
                  onClick={() => setStep(1)}
                  className="w-full sm:w-auto h-auto px-3.5 py-2.5 inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back to QR</span>
                </Button>
                <Button
                  type="submit"
                  form="upi-payment-form"
                  variant="default"
                  disabled={isSubmitting}
                  className="w-full sm:w-auto h-auto py-2.5 px-4 inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  {isSubmitting ? (
                    <>
                      <Loader inline size="sm" />
                      <span>Submitting...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="size-4.5!" />
                      <span>Submit Payment Details</span>
                    </>
                  )}
                </Button>
              </div>
              <div className="flex items-center justify-center gap-1.5 text-slate-500 lg:pt-3.75">
                <ShieldCheck className="size-4.75! text-emerald-600 shrink-0" />
                <span className="text-xs!">
                  Verified &amp; activated within 24 hours of UTR submission
                </span>
              </div>
            </div>
          )}
        </div>
      </AlertModal>

      <DownloadQrCard
        ref={qrCardRef}
        planName={planName}
        durationLabel={durationLabel}
        amount={amount}
        qrImageSrc={qrImageSrc}
      />
    </>
  );
}

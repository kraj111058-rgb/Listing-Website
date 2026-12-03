"use client";

import { useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { 
  Send, 
  Phone, 
  MessageSquare, 
  Loader2
} from "lucide-react";
import { Modal } from "@/components/common/modal";
import { InputWithLabel } from "@/components/common/input-with-label";
import { TextareaWithLabel } from "@/components/common/textarea-with-label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { listingInquiryFormSchema, type ListingInquiryFormValues } from "@/schemas";
import { saveCustomerInquiry } from "@/data";
import type { ListingWithRelations } from "@/services/listing";
import type { ListingServiceProductData } from "@/services/services-products";

interface ListingInquiryModalProps {
  listing: ListingWithRelations;
  services?: ListingServiceProductData[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedService?: string;
}

export function ListingInquiryModal({
  listing,
  services = [],
  open,
  onOpenChange,
  selectedService,
}: ListingInquiryModalProps) {
  const activeService =
    selectedService ||
    services[0]?.name ||
    "General Product / Service Consultation";

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ListingInquiryFormValues>({
    resolver: zodResolver(listingInquiryFormSchema),
    defaultValues: {
      fullName: "",
      phone: "",
      email: "",
      service: activeService,
      preferredContact: "WhatsApp",
      message: "",
    },
  });

  useEffect(() => {
    if (open) {
      setValue("service", activeService);
    }
  }, [open, activeService, setValue]);

  const handleClose = () => {
    reset();
    onOpenChange(false);
  };

  const categoryName = listing.category?.name || "Business";
  const cityName = listing.city?.name || "";

  const onSubmit = async (data: ListingInquiryFormValues) => {
    // Brief submission delay for UX
    await new Promise((resolve) => setTimeout(resolve, 350));
    saveCustomerInquiry({
      listingId: listing.id,
      listingName: listing.name,
      listingCategory: categoryName,
      listingCity: cityName,
      fullName: data.fullName,
      phone: data.phone,
      email: data.email,
      service: data.service || activeService,
      preferredContact: data.preferredContact,
      message: data.message || "",
    });
    reset();
    onOpenChange(false);
  };

  return (
    <Modal
      open={open}
      onOpenChange={(val) => {
        onOpenChange(val);
        if (!val) {
          reset();
        }
      }}
      maxWidth="sm:max-w-xl"
      title={selectedService ? `Inquire: ${selectedService}` : "Send Product / Service Inquiry"}
      description={`Directly connect with ${listing.name} to receive quotes, availability, and service details.`}
      headerIcon={
        <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0 shadow-xs">
          <Send size={16} />
        </div>
      }
      asForm={true}
      onSubmit={handleSubmit(onSubmit)}
      footer={
        <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end w-full gap-2 sm:gap-2.5">
          <Button
            type="button"
            variant="outline"
            disabled={isSubmitting}
            onClick={handleClose}
            className="w-full sm:w-auto h-9 sm:h-10 px-4 rounded-[10px] text-xs sm:text-sm font-semibold cursor-pointer"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={isSubmitting}
            className="w-full sm:w-auto h-9 sm:h-10 px-5 rounded-[10px] bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs sm:text-sm shadow-xs transition-all cursor-pointer flex items-center justify-center gap-1.5"
          >
            {isSubmitting ? (
              <>
                <Loader2 size={14} className="animate-spin text-white" />
                <span>Sending...</span>
              </>
            ) : (
              <>
                <Send size={14} />
                <span>Submit Inquiry</span>
              </>
            )}
          </Button>
        </div>
      }
    >
      <div className="space-y-4 py-1 min-w-0">
        {/* Target Business Banner */}
        <div className="p-2.5 sm:p-3 rounded-xl bg-indigo-50/70 border border-indigo-100 flex items-center justify-between gap-2.5 min-w-0">
          <div className="flex items-center gap-2 sm:gap-2.5 min-w-0 flex-1">
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-indigo-600 text-white font-bold text-xs flex items-center justify-center shrink-0">
              {listing.name.charAt(0)}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-slate-900 truncate">
                {listing.name}
              </p>
              <p className="text-[10px] sm:text-[11px] text-slate-500 truncate">
                {[categoryName, cityName].filter(Boolean).join(" • ")}
              </p>
            </div>
          </div>
        </div>

        {/* Form grid with Controller inputs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-3.5">
          <Controller
            name="fullName"
            control={control}
            render={({ field }) => (
              <InputWithLabel
                id="inquiry-full-name"
                label="Your Name"
                placeholder="e.g. Rahul Sharma"
                error={errors.fullName?.message}
                disabled={isSubmitting}
                {...field}
              />
            )}
          />

          <Controller
            name="phone"
            control={control}
            render={({ field }) => (
              <InputWithLabel
                id="inquiry-phone"
                label="Mobile Number"
                type="tel"
                placeholder="e.g. 98765 43210"
                error={errors.phone?.message}
                disabled={isSubmitting}
                {...field}
              />
            )}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-3.5">
          <Controller
            name="email"
            control={control}
            render={({ field }) => (
              <InputWithLabel
                id="inquiry-email"
                label="Email Address"
                type="email"
                placeholder="e.g. rahul@example.com"
                error={errors.email?.message}
                disabled={isSubmitting}
                {...field}
              />
            )}
          />

          <Controller
            name="service"
            control={control}
            render={({ field }) => (
              <InputWithLabel
                id="inquiry-service"
                label="Selected Service / Product"
                placeholder="Selected Service or Product"
                error={errors.service?.message}
                disabled={true}
                readOnly
                className="bg-slate-100 text-slate-800 font-semibold cursor-not-allowed border-slate-200 select-none"
                {...field}
              />
            )}
          />
        </div>

        {/* Preferred contact channel via Controller */}
        <Controller
          name="preferredContact"
          control={control}
          render={({ field }) => (
            <div className="space-y-2">
              <label className="text-xs sm:text-sm font-bold text-slate-700 select-none block">
                How should the business owner contact you?
              </label>
              <div className="grid grid-cols-2 gap-2 min-w-0">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={isSubmitting}
                  onClick={() => field.onChange("WhatsApp")}
                  className={cn(
                    "h-9 sm:h-10 min-w-0 px-2 sm:px-3 rounded-[10px] border text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 sm:gap-2 cursor-pointer transition-all",
                    field.value === "WhatsApp"
                      ? "bg-teal-50 border-teal-500 text-teal-800 shadow-xs ring-1 ring-teal-500/30"
                      : "border-slate-200 text-slate-600 hover:bg-slate-50"
                  )}
                >
                  <MessageSquare size={14} className={cn("shrink-0", field.value === "WhatsApp" ? "text-teal-600" : "")} />
                  <span>WhatsApp</span>
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={isSubmitting}
                  onClick={() => field.onChange("Phone")}
                  className={cn(
                    "h-9 sm:h-10 min-w-0 px-2 sm:px-3 rounded-[10px] border text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 sm:gap-2 cursor-pointer transition-all",
                    field.value === "Phone"
                      ? "bg-indigo-50 border-indigo-500 text-indigo-900 shadow-xs ring-1 ring-indigo-500/30"
                      : "border-slate-200 text-slate-600 hover:bg-slate-50"
                  )}
                >
                  <Phone size={14} className={cn("shrink-0", field.value === "Phone" ? "text-indigo-600" : "")} />
                  <span>Phone</span>
                </Button>
              </div>
              {errors.preferredContact && (
                <p className="text-xs text-destructive">{errors.preferredContact.message}</p>
              )}
            </div>
          )}
        />

        {/* Requirement Message via Controller */}
        <Controller
          name="message"
          control={control}
          render={({ field }) => (
            <TextareaWithLabel
              id="inquiry-message"
              label="Inquiry / Requirement Details"
              placeholder="Share specific details about what you need (e.g. batch timings, expected start date, quantity, questions)..."
              error={errors.message?.message}
              disabled={isSubmitting}
              {...field}
            />
          )}
        />
      </div>
    </Modal>
  );
}

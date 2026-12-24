"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Container, AppBreadcrumb } from "@/components/common";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { ListingPlanTier } from "@/enums";
import {
  useIncrementListingViews,
  type ListingWithRelations,
} from "@/services/listing";
import { usePublicListingServices } from "@/services/services-products";
import { ListingDetailHeader } from "./listing-detail-header";
import { ListingContactCards } from "./listing-contact-cards";
import { ListingQuickInfo } from "./listing-quick-info";
import { ListingAbout } from "./listing-about";
import { ListingGallery } from "./listing-gallery";
import { ListingTags } from "./listing-tags";
import { ListingLocationMap } from "./listing-location-map";
import { ListingBusinessHours } from "./listing-business-hours";
import { ListingReviews } from "./listing-reviews";
import { ListingFAQs } from "./listing-faqs";
import { ListingSimilarBusinesses } from "./listing-similar-businesses";
import { ListingDetailSidebar } from "./listing-detail-sidebar";
import { ListingInquiryModal } from "./listing-inquiry-modal";
import { ListingServicesProducts } from "./listing-services-products";
import { ArrowLeft, SearchX, Store, Briefcase } from "lucide-react";
import { cn } from "@/lib/utils";

interface ListingDetailContentProps {
  listing: ListingWithRelations | null;
}

const VIEW_COOLDOWN_MS = 24 * 60 * 60 * 1000;

export function ListingDetailContent({ listing }: ListingDetailContentProps) {
  
  const [activeTab, setActiveTab] = useState<string>("overview");
  const [isInquiryOpen, setIsInquiryOpen] = useState(false);
  const [selectedService, setSelectedService] = useState<string>("");
  const [viewIncrement, setViewIncrement] = useState<number>(0);

  const currentViews = (listing?.views ?? 0) + viewIncrement;

  const canShowServicesTab = Boolean(
    listing &&
      listing.plan_tier !== ListingPlanTier.FREE &&
      (listing.plan?.services_limit !== undefined
        ? listing.plan.services_limit > 0
        : true)
  );

  const { data: services = [], isLoading: isServicesLoading } = usePublicListingServices(canShowServicesTab ? listing?.id : undefined);
  const { mutate: incrementViews } = useIncrementListingViews();

  // Track unique public listing view (24-hour cooldown)
  useEffect(() => {
    if (!listing?.id || typeof window === "undefined") return;

    const storageKey = `viewed_listing_${listing.id}`;
    const lastViewed = localStorage.getItem(storageKey);

    if (!lastViewed || Date.now() - Number(lastViewed) > VIEW_COOLDOWN_MS) {
      localStorage.setItem(storageKey, Date.now().toString());
      incrementViews(listing.id, {
        onSuccess: () => {
          setViewIncrement((prev) => prev + 1);
        },
      });
    }
  }, [listing?.id, incrementViews]);

  const handleOpenInquiry = (serviceName?: string) => {
    setSelectedService(serviceName || "");
    setIsInquiryOpen(true);
  };

  if (!listing) {
    return (
      <div className="bg-slate-50/60 min-h-[70vh] py-16 flex items-center justify-center">
        <Container>
          <div className="max-w-md mx-auto bg-white rounded-3xl p-10 text-center border border-slate-200/80 shadow-sm space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto">
              <SearchX size={32} />
            </div>
            <h2 className="text-2xl font-bold text-slate-900">
              Listing Not Found
            </h2>
            <p className="text-sm text-slate-500 leading-relaxed">
              We couldn&apos;t find the listing you were looking for. It may have
              been removed, expired, or the URL might be incorrect.
            </p>
            <div className="pt-2">
              <Link href="/listings">
                <Button className="rounded-xl px-5 h-11 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm cursor-pointer">
                  <ArrowLeft size={16} className="mr-2" />
                  <span>Back to Listings</span>
                </Button>
              </Link>
            </div>
          </div>
        </Container>
      </div>
    );
  }

  const servicesCount = services.length;
  const categoryName = listing.category?.name || "Business";
  const categorySlug = listing.category?.slug;

  const breadcrumbs = [
    { label: "Home", href: "/" },
    { label: "Listings", href: "/listings" },
    ...(categorySlug
      ? [{ label: categoryName, href: `/listings?category=${categorySlug}` }]
      : []),
    { label: listing.name },
  ];

  return (
    <div className="bg-slate-50/60 min-h-screen pb-16">
      {/* Top Breadcrumb Bar */}
      <div className="bg-white border-b border-slate-200/70 py-3.5">
        <Container>
          <AppBreadcrumb items={breadcrumbs} />
        </Container>
      </div>

      {/* Main Content & Sidebar Grid */}
      <Container className="pt-6 sm:pt-8">
        <div className="flex flex-col lg:flex-row items-start gap-8">
          {/* Main Left Column (approx. 70% width on desktop) */}
          <main className="w-full lg:w-[70%] min-w-0 space-y-6">
            {/* 1. Header Card (Stays prominent at top of business details) */}
            <ListingDetailHeader listing={listing} views={currentViews} />

            {/* 2. Navigation Tabs */}
            <Tabs
              value={activeTab}
              onValueChange={(val) => setActiveTab(val as string)}
              className="w-full space-y-6"
            >
              {/* Tab Navigation Pill Bar */}
              {canShowServicesTab && (
                <div className="bg-white rounded-2xl p-1.5 border border-slate-200/80 shadow-xs">
                  <TabsList className="w-full flex items-center bg-slate-100/80 p-1 rounded-xl gap-1.5 h-auto">
                    <TabsTrigger
                      value="overview"
                      className={cn(
                        "flex-1 py-2.5 px-4 rounded-lg font-semibold text-sm transition-all flex items-center justify-center gap-2 cursor-pointer border",
                        activeTab === "overview"
                          ? "bg-white text-indigo-600 shadow-xs border-slate-200/70 font-bold"
                          : "text-slate-600 hover:text-slate-900 hover:bg-white/60 border-transparent"
                      )}
                    >
                      <Store
                        size={17}
                        className={
                          activeTab === "overview"
                            ? "text-indigo-600"
                            : "text-slate-500"
                        }
                      />
                      <span>Overview</span>
                    </TabsTrigger>

                    <TabsTrigger
                      value="services"
                      className={cn(
                        "flex-1 py-2.5 px-4 rounded-lg font-semibold text-sm transition-all flex items-center justify-center gap-2 cursor-pointer border",
                        activeTab === "services"
                          ? "bg-white text-indigo-600 shadow-xs border-slate-200/70 font-bold"
                          : "text-slate-600 hover:text-slate-900 hover:bg-white/60 border-transparent"
                      )}
                    >
                      <Briefcase
                        size={17}
                        className={
                          activeTab === "services"
                            ? "text-indigo-600"
                            : "text-slate-500"
                        }
                      />
                      <span>Services &amp; Products</span>
                      {servicesCount > 0 && (
                        <span
                          className={cn(
                            "px-2 py-0.5 rounded-full text-xs font-bold transition-colors ml-0.5",
                            activeTab === "services"
                              ? "bg-indigo-50 text-indigo-600 border border-indigo-100"
                              : "bg-slate-200/80 text-slate-600"
                          )}
                        >
                          {servicesCount}
                        </span>
                      )}
                    </TabsTrigger>
                  </TabsList>
                </div>
              )}

              {/* TAB 1: Overview & General Details */}
              <TabsContent value="overview" className="space-y-6 mt-0">
                <ListingContactCards listing={listing} />
                <ListingQuickInfo listing={listing} />
                <ListingAbout listing={listing} />
                <ListingGallery listing={listing} />
                <ListingLocationMap listing={listing} />
                <ListingBusinessHours listing={listing} />
                <ListingReviews listing={listing} />
                <ListingFAQs listing={listing} />
                <ListingTags listing={listing} />
              </TabsContent>

              {/* TAB 2: Services & Products */}
              <TabsContent value="services" className="space-y-6 mt-0">
                {(isServicesLoading || servicesCount > 0) && (
                  <ListingServicesProducts
                    listingName={listing.name}
                    items={services}
                    isLoading={isServicesLoading}
                    onInquire={handleOpenInquiry}
                  />
                )}

                {!isServicesLoading && servicesCount === 0 && (
                  <div className="bg-white rounded-3xl p-10 sm:p-12 border border-slate-200/80 shadow-[0_4px_24px_rgba(0,0,0,0.04)] text-center space-y-4">
                    <div className="w-16 h-16 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto">
                      <Briefcase size={28} />
                    </div>
                    <div className="space-y-1">
                      <h3 className="text-xl font-bold text-slate-900">
                        No Direct Catalog Items Listed
                      </h3>
                      <p className="text-sm text-slate-500 max-w-md mx-auto leading-relaxed">
                        {listing.name} has not published individual service or
                        product items yet.
                      </p>
                    </div>
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </main>

          {/* Right Sidebar Column */}
          <div className="w-full lg:w-[30%] lg:sticky lg:top-24">
            <ListingDetailSidebar
              listing={listing}
              onOpenInquiry={() => handleOpenInquiry()}
            />
          </div>
        </div>

        {/* Similar Businesses */}
        <div className="mt-12 sm:mt-16 pt-10 sm:pt-12 border-t border-slate-200/80">
          <ListingSimilarBusinesses currentListing={listing} />
        </div>
      </Container>

      {/* Customer Inquiry Modal */}
      <ListingInquiryModal
        listing={listing}
        services={services}
        open={isInquiryOpen}
        onOpenChange={setIsInquiryOpen}
        selectedService={selectedService}
      />
    </div>
  );
}

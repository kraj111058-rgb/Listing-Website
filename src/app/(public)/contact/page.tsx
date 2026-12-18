import { JsonLd } from "@/components/common";
import {
  ContactCards,
  ContactFormSection,
  ContactHero,
} from "@/components/features/contact";
import { buildBreadcrumbSchema, buildPageMetadata } from "@/lib/seo";
import type { Metadata } from "next";

export const metadata: Metadata = buildPageMetadata({
  title: "Contact Us | OneListy",
  description:
    "Questions about listings, verification or advertising? Contact the OneListy team. We reply within 24 hours.",
  path: "/contact",
});

const breadcrumbSchema = buildBreadcrumbSchema([
  { name: "Home", path: "/" },
  { name: "Contact Us", path: "/contact" },
]);

export default function ContactPage() {
  return (
    <div className="w-full flex flex-col">
      <JsonLd data={breadcrumbSchema} />
      
      {/* 1. Emerald Hero Header */}
      <ContactHero />

      {/* 2. Floating Contact Information Cards */}
      <ContactCards />

      {/* 3. Main Contact Form & FAQ Section */}
      <ContactFormSection />
    </div>
  );
}

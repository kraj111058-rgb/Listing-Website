import { JsonLd } from "@/components/common";
import {
  ContactCards,
  ContactFormSection,
  ContactHero,
} from "@/components/features/contact";
import { buildBreadcrumbSchema, buildDynamicMetadata } from "@/lib/seo";
import type { Metadata } from "next";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  return buildDynamicMetadata("/contact");
}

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

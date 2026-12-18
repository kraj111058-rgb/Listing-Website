import { JsonLd } from "@/components/common";
import {
  LegalPageLayout,
  LegalSectionCard,
  type LegalTocItem,
} from "@/components/features/legal";
import { buildBreadcrumbSchema, buildPageMetadata } from "@/lib/seo";
import { ArrowRight, CheckCircle2, Mail, MapPin, XCircle } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = buildPageMetadata({
  title: "Terms of Service & Business Listing Rules | OneListy",
  description:
    "Terms and conditions governing the use of OneListy, including business listing standards, user account responsibilities, and promotional plan policies.",
  path: "/terms",
});

const keyPoints = [
  { icon: "check", text: "You must be at least 18 years old to create an account" },
  { icon: "check", text: "All business listings must contain accurate and genuine information" },
  { icon: "check", text: "Business listings are subject to review before publication" },
  { icon: "cross", text: "Paid promotional plans are non-refundable and non-cancellable once verified and activated" },
  { icon: "check", text: "We reserve the right to reject, suspend, or remove listings and accounts that violate our guidelines" },
  { icon: "check", text: "These terms are governed by the laws of India (courts in Surat, Gujarat)" },
];

const prohibitedItems = [
  "Adult or sexually explicit content",
  "Illegal gambling, betting, or lottery services",
  "Fraudulent cryptocurrency or investment schemes",
  "Hate speech, harassment, threats, or defamatory content",
  "Counterfeit, pirated, or illegally distributed products",
  "Illegal pharmaceuticals, controlled substances, or weapons",
  "Pyramid schemes and fraudulent financial services",
  "Malware, spyware, phishing, or harmful software",
  "Fake business identities or misleading contact information",
  "Fake reviews, manipulated ratings, or deceptive testimonials",
  "Spam, unauthorized advertising, or abusive promotional activities",
];

const tableOfContents: LegalTocItem[] = [
  { id: "acceptance-of-terms", title: "1. Acceptance of Terms" },
  { id: "registration", title: "2. User Registration and Accounts" },
  { id: "license", title: "3. License to Use the Platform" },
  { id: "copyright-retransmission", title: "4. Copyright & IP" },
  { id: "content-disclaimer", title: "5. Content Disclaimer" },
  { id: "listing-rank-rules", title: "6. Listing Ranking & Display" },
  { id: "prohibited-content", title: "7. Prohibited Content" },
  { id: "business-listings", title: "8. Business Listing Guidelines" },
  { id: "featured-listings-payments", title: "9. Featured Listings & Payments" },
  { id: "third-party-links", title: "10. Third-Party Links" },
  { id: "reviews-user-content", title: "11. Reviews & User Content" },
  { id: "disclaimers-liability", title: "12. Disclaimers & Liability" },
  { id: "governing-law", title: "13. Governing Law" },
  { id: "terms-changes", title: "14. Changes to These Terms" },
  { id: "contact-information", title: "15. Contact Information" },
];

const breadcrumbSchema = buildBreadcrumbSchema([
  { name: "Home", path: "/" },
  { name: "Terms of Service", path: "/terms" },
]);

export default function TermsOfServicePage() {
  return (
    <>
      <JsonLd data={breadcrumbSchema} />

      <LegalPageLayout
        currentPath="/terms"
        badgeLabel="Terms of Service"
        title="Terms of Service – OneListy"
        subtitle="Please read these Terms of Service carefully before accessing or using OneListy. By visiting, registering, submitting a business listing, or using any of our services, you agree to comply with these terms."
        lastUpdated="December 15, 2026"
        tocItems={tableOfContents}
      >
        {/* Key Points Card */}
        <div className="bg-amber-50/70 border border-amber-200/80 rounded-2xl p-6 sm:p-7 shadow-2xs">
          <h2 className="text-base sm:text-lg font-bold text-slate-900 mb-3.5">
            Key Points
          </h2>
          <ul className="space-y-2.5">
            {keyPoints.map((item) => (
              <li key={item.text} className="flex items-start gap-2.5 text-sm text-slate-800 font-medium">
                {item.icon === "check" ? (
                  <CheckCircle2 size={17} className="text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <XCircle size={17} className="text-rose-600 shrink-0 mt-0.5" />
                )}
                <span>{item.text}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Section 1 */}
        <LegalSectionCard id="acceptance-of-terms" number="01" title="Acceptance of Terms">
          <p>
            By accessing, browsing, registering, or using OneListy (&quot;Website&quot;, &quot;Platform&quot;, &quot;we&quot;, &quot;us&quot;, &quot;our&quot;), you acknowledge that you have read, understood, and agreed to these Terms of Service.
          </p>
          <p>
            These terms apply to all visitors, registered users, business owners, advertisers, and other individuals accessing our platform. If you do not agree with any part of these terms, you must discontinue using OneListy immediately.
          </p>
          <p className="text-slate-500 text-sm">
            For questions or concerns regarding these terms, contact us at{" "}
            <a href="mailto:info@onelisty.com" className="text-indigo-600 font-semibold hover:underline">
              info@onelisty.com
            </a>
            .
          </p>
        </LegalSectionCard>

        {/* Section 2 */}
        <LegalSectionCard id="registration" number="02" title="User Registration and Accounts">
          <p>To access certain features of OneListy, you may need to create an account. By registering, you agree that:</p>
          <ul className="list-disc pl-6 space-y-2">
            <li>You are at least 18 years old</li>
            <li>All information provided during registration is accurate, complete, and up to date</li>
            <li>You will maintain the confidentiality of your login credentials</li>
            <li>You will not share, sell, or transfer your account without our authorization</li>
            <li>You are responsible for all activities conducted through your account</li>
            <li>You will notify us immediately if you suspect unauthorized access to your account</li>
          </ul>
          <p>
            We reserve the right to suspend, restrict, or terminate accounts involved in fraudulent activities, misleading information, unauthorized access, or violations of these terms.
          </p>
        </LegalSectionCard>

        {/* Section 3 */}
        <LegalSectionCard id="license" number="03" title="License to Use the Platform">
          <p>
            OneListy grants users a limited, non-exclusive, non-transferable, and revocable license to access and use the platform for lawful personal and business discovery purposes. You may use OneListy to:
          </p>
          <ul className="list-disc pl-6 space-y-2">
            <li>Discover local businesses and service providers</li>
            <li>Search and browse business categories and cities</li>
            <li>View publicly available business information</li>
            <li>Submit genuine business listings, services, and inquiries</li>
            <li>Post authentic customer reviews</li>
            <li>Access available platform features and tools</li>
          </ul>
          <p>
            You may not use our platform to reproduce, redistribute, commercially exploit, or misuse our services without prior written permission.
          </p>
        </LegalSectionCard>

        {/* Section 4 */}
        <LegalSectionCard id="copyright-retransmission" number="04" title="Copyright and Intellectual Property">
          <p>
            All original website content, branding, logos, graphics, user interface designs, website architecture, and platform functionality developed or owned by OneListy are protected by applicable intellectual property and copyright laws. You may not:
          </p>
          <ul className="list-disc pl-6 space-y-2">
            <li>Copy or reproduce our website design or original content without permission</li>
            <li>Scrape, harvest, or extract business directory information using automated tools without authorization</li>
            <li>Resell or redistribute our directory database</li>
            <li>Copy our branding, logos, or trademarks</li>
            <li>Reverse engineer or attempt to disrupt our platform</li>
            <li>Use our intellectual property for unauthorized commercial purposes</li>
          </ul>
          <p>
            Business owners retain ownership of the content and materials they submit, subject to the rights and permissions granted to OneListy under these terms. By submitting content, you grant OneListy a non-exclusive, worldwide, royalty-free license to host, display, reproduce, format, and distribute that content as reasonably necessary to operate, promote, and improve the platform.
          </p>
        </LegalSectionCard>

        {/* Section 5 */}
        <LegalSectionCard id="content-disclaimer" number="05" title="Content Disclaimer">
          <p>
            OneListy provides a platform for discovering businesses, products, and services. Business descriptions, addresses, contact details, prices, photographs, operating hours, and other listing information may be submitted by business owners or authorized representatives.
          </p>
          <p>
            Although we review and moderate submitted information, we do not guarantee that all business information is accurate, complete, current, or independently verified. OneListy does not guarantee the quality, legality, reliability, or availability of third-party products and services. Users should independently verify important details before making purchasing decisions or engaging with any listed business.
          </p>
        </LegalSectionCard>

        {/* Section 6 */}
        <LegalSectionCard id="listing-rank-rules" number="06" title="Listing Ranking and Display Rules">
          <p>
            OneListy may organize business listings using different ranking and display factors to improve search and discovery. These factors may include:
          </p>
          <ul className="list-disc pl-6 space-y-2">
            <li>Business category and search query relevance</li>
            <li>Listing completeness, accuracy, and verification status</li>
            <li>Publication and update dates</li>
            <li>Location, city, and state proximity</li>
            <li>Featured or promotional plan tier and active status</li>
          </ul>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 pt-1">
            <div className="bg-slate-50/80 border border-slate-200/70 rounded-xl p-4 space-y-1">
              <h3 className="text-sm font-bold text-slate-900">Featured &amp; Priority</h3>
              <p className="text-xs sm:text-sm text-slate-600">
                Businesses on eligible paid promotional plans receive priority placement per their selected tier.
              </p>
            </div>
            <div className="bg-slate-50/80 border border-slate-200/70 rounded-xl p-4 space-y-1">
              <h3 className="text-sm font-bold text-slate-900">Tie-Breaking</h3>
              <p className="text-xs sm:text-sm text-slate-600">
                Same-priority listings may be ordered by publication date, updates, or relevance criteria.
              </p>
            </div>
            <div className="bg-slate-50/80 border border-slate-200/70 rounded-xl p-4 space-y-1">
              <h3 className="text-sm font-bold text-slate-900">Recent Listings</h3>
              <p className="text-xs sm:text-sm text-slate-600">
                Recent Listings sections display businesses sorted by submission or publication timestamps.
              </p>
            </div>
          </div>
          <p className="text-slate-500 text-sm">
            OneListy reserves the right to modify ranking algorithms, search results, and display arrangements to improve platform performance and user experience. Paid placement does not guarantee a specific search ranking, number of visitors, inquiries, leads, or sales unless expressly agreed in writing.
          </p>
        </LegalSectionCard>

        {/* Section 7 */}
        <LegalSectionCard id="prohibited-content" number="07" title="Prohibited Content and Activities">
          <p>
            Users and business owners must not use OneListy to promote, publish, or engage in unlawful, deceptive, harmful, or abusive activities. The following content and activities are prohibited:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {prohibitedItems.map((item) => (
              <div
                key={item}
                className="flex items-start gap-2 bg-slate-50/80 border border-slate-200/70 rounded-xl px-3.5 py-2.5 text-sm text-slate-700"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500 shrink-0 mt-2" />
                <span>{item}</span>
              </div>
            ))}
          </div>
          <p className="text-slate-500 text-sm">
            We reserve the right to investigate reported violations and remove content or restrict accounts where appropriate.
          </p>
        </LegalSectionCard>

        {/* Section 8 */}
        <LegalSectionCard id="business-listings" number="08" title="Business Listing Guidelines">
          <p>
            OneListy allows eligible businesses and authorized representatives to submit business listings. By submitting a listing, you confirm that:
          </p>
          <ul className="list-disc pl-6 space-y-2">
            <li>You are the business owner or an authorized representative</li>
            <li>The business information provided is accurate and genuine</li>
            <li>You have permission to submit the business logo, photographs, and other materials</li>
            <li>Your listing does not violate applicable laws or third-party intellectual property rights</li>
            <li>Your business does not engage in prohibited activities</li>
          </ul>
          <div className="bg-slate-50/80 border border-slate-200/70 rounded-xl p-4 sm:p-5 space-y-2">
            <h3 className="text-sm font-bold text-slate-900">Listing Review and Approval</h3>
            <p className="text-sm text-slate-600">
              New business listings and significant modifications may undergo quality and compliance reviews before publication. OneListy reserves the right to:
            </p>
            <ul className="list-disc pl-5 space-y-1 text-sm text-slate-600">
              <li>Approve or reject submitted listings</li>
              <li>Request additional information or verification</li>
              <li>Edit or remove misleading or inappropriate content</li>
              <li>Suspend or delete listings that violate our policies</li>
              <li>Remove duplicate, inactive, or fraudulent listings</li>
            </ul>
            <p className="text-xs sm:text-sm text-slate-500 pt-1">
              Submitting a listing does not guarantee publication or permanent placement on the platform.
            </p>
          </div>
        </LegalSectionCard>

        {/* Section 9 */}
        <LegalSectionCard id="featured-listings-payments" number="09" title="Featured Listings and Payments">
          <p>OneListy offers optional paid promotional services, including:</p>
          <ul className="list-disc pl-6 space-y-2">
            <li>Featured business listings and priority placement</li>
            <li>Promotional advertising packages and enhanced visibility</li>
            <li>Expanded services &amp; products catalog limits per selected plan</li>
          </ul>
          <div className="space-y-3 pt-1">
            <div className="bg-slate-50/80 border border-slate-200/70 rounded-xl p-4 space-y-1">
              <h3 className="text-sm font-bold text-slate-900">Payments &amp; Verification</h3>
              <p className="text-sm text-slate-600">
                Payments for applicable paid plans are submitted via direct UPI transfer along with your 12-digit UTR reference number (and optional payment screenshot) for manual verification by our administrative team.
              </p>
            </div>
            <div className="bg-slate-50/80 border border-slate-200/70 rounded-xl p-4 space-y-1">
              <h3 className="text-sm font-bold text-slate-900">Subscription and Manual Renewal</h3>
              <p className="text-sm text-slate-600">
                Promotional plans remain active for the selected plan duration once verified and approved. Plans do not auto-debit or auto-renew; manual renewal is required after expiration.
              </p>
            </div>
            <div className="bg-slate-50/80 border border-slate-200/70 rounded-xl p-4 space-y-1">
              <h3 className="text-sm font-bold text-slate-900">Non-Refundable &amp; Non-Cancellable</h3>
              <p className="text-sm text-slate-600">
                All fees paid for Featured Listings or promotional plans are final, non-refundable, and non-cancellable once verified and activated. Users are advised to carefully review plan details and pricing before submitting payment.
              </p>
            </div>
          </div>
        </LegalSectionCard>

        {/* Section 10 */}
        <LegalSectionCard id="third-party-links" number="10" title="Third-Party Links and Services">
          <p>
            OneListy may contain links to external business websites, social media profiles, and third-party services. These external websites and services operate independently of OneListy. We do not control or guarantee:
          </p>
          <ul className="list-disc pl-6 space-y-2">
            <li>The accuracy of third-party website information</li>
            <li>Their privacy practices or security standards</li>
            <li>Their products, services, or commercial offers</li>
            <li>Transactions or disputes between users and third parties</li>
          </ul>
          <p className="text-slate-500 text-sm">
            Users access external websites at their own discretion and should review the relevant third-party terms and privacy policies.
          </p>
        </LegalSectionCard>

        {/* Section 11 */}
        <LegalSectionCard id="reviews-user-content" number="11" title="Reviews and User-Generated Content">
          <p>
            OneListy allows registered users to submit ratings, reviews, and comments. By submitting content, you confirm that:
          </p>
          <ul className="list-disc pl-6 space-y-2">
            <li>Your reviews reflect genuine customer experiences</li>
            <li>Your content is accurate to the best of your knowledge</li>
            <li>You do not submit fake, paid, misleading, or manipulated reviews</li>
            <li>Your content does not contain harassment, threats, or unlawful material</li>
            <li>You have the necessary rights to publish any materials you submit</li>
          </ul>
          <p>
            We reserve the right to moderate, reject, edit where appropriate, or remove content that violates our guidelines or applicable laws. OneListy is not responsible for the independent opinions expressed by users.
          </p>
        </LegalSectionCard>

        {/* Section 12 */}
        <LegalSectionCard id="disclaimers-liability" number="12" title="Disclaimers and Limitation of Liability">
          <p>
            OneListy is provided on an &quot;AS IS&quot; and &quot;AS AVAILABLE&quot; basis. We do not guarantee that:
          </p>
          <ul className="list-disc pl-6 space-y-2">
            <li>The platform will always be available without interruption</li>
            <li>All business listings will remain completely accurate or updated</li>
            <li>Every listed business will respond to customer inquiries</li>
            <li>Users will receive a particular number of leads, views, or inquiries</li>
            <li>The platform will be free from technical errors or security incidents</li>
          </ul>
          <p>
            To the maximum extent permitted by applicable law, OneListy and its operators will not be liable for any indirect, incidental, special, or consequential damages resulting from your use of the platform, including disputes, losses, or damages arising from interactions or transactions between users and listed businesses. Nothing in these terms excludes liability that cannot legally be excluded under applicable Indian law.
          </p>
        </LegalSectionCard>

        {/* Section 13 */}
        <LegalSectionCard id="governing-law" number="13" title="Governing Law and Jurisdiction">
          <p>
            These Terms of Service are governed by and construed in accordance with the laws of the Republic of India. Any disputes arising out of or relating to the use of OneListy shall be subject to the exclusive jurisdiction of the competent courts in <strong className="text-slate-900 font-semibold">Surat, Gujarat, India</strong>, subject to applicable laws governing jurisdiction and consumer rights.
          </p>
        </LegalSectionCard>

        {/* Section 14 */}
        <LegalSectionCard id="terms-changes" number="14" title="Changes to These Terms">
          <p>
            We reserve the right to modify, update, or revise these Terms of Service when necessary to reflect changes in our platform, business operations, services, or legal requirements. Updated terms will be published on this page along with a revised &quot;Last Updated&quot; date, and where appropriate we may notify registered users through email or website notifications. Continued use of OneListy after updated terms become effective constitutes acceptance of the revised terms.
          </p>
        </LegalSectionCard>

        {/* Section 15 */}
        <LegalSectionCard id="contact-information" number="15" title="Contact Information">
          <p>
            If you have questions, concerns, complaints, or legal inquiries regarding these Terms of Service, please contact us:
          </p>

          <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-5 space-y-3">
            <div className="flex items-center gap-3">
              <Mail size={18} className="text-indigo-600 shrink-0" />
              <a href="mailto:info@onelisty.com" className="text-indigo-600 font-bold hover:underline text-sm sm:text-base">
                info@onelisty.com
              </a>
            </div>
            <div className="flex items-center gap-3">
              <MapPin size={18} className="text-indigo-600 shrink-0" />
              <span className="text-slate-700 text-sm sm:text-base">
                OneListy, Katargam, Surat, Gujarat, India – 395004
              </span>
            </div>
          </div>

          <div className="pt-2 flex flex-wrap items-center gap-4">
            <Link
              href="/privacy"
              className="inline-flex items-center gap-1.5 text-indigo-600 hover:text-indigo-700 font-bold text-sm"
            >
              <span>Read Privacy Policy</span>
              <ArrowRight size={14} />
            </Link>
            <span className="text-slate-300">|</span>
            <Link
              href="/contact"
              className="inline-flex items-center gap-1.5 text-slate-600 hover:text-slate-900 font-bold text-sm"
            >
              <span>Contact Support</span>
            </Link>
          </div>
        </LegalSectionCard>
      </LegalPageLayout>
    </>
  );
}

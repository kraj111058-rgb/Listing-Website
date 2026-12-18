import { JsonLd } from "@/components/common";
import {
  LegalPageLayout,
  LegalSectionCard,
  type LegalTocItem,
} from "@/components/features/legal";
import { buildBreadcrumbSchema, buildPageMetadata } from "@/lib/seo";
import { ArrowRight, CheckCircle2, Mail, MapPin } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = buildPageMetadata({
  title: "Privacy Policy & User Data Protection | OneListy",
  description:
    "How OneListy collects, stores, and safeguards personal and business listing information, including user privacy rights, security, and cookies.",
  path: "/privacy",
});

const quickSummary = [
  "We collect only the information necessary to operate and improve our platform.",
  "We do not sell your personal information to third parties.",
  "Business information submitted for public listings may be visible to website visitors.",
  "You can request access, correction, or deletion of your personal information.",
  "You can opt out of non-essential marketing communications at any time.",
];

const tableOfContents: LegalTocItem[] = [
  { id: "information-we-collect", title: "1. Information We Collect" },
  { id: "how-we-use-information", title: "2. How We Use Your Information" },
  { id: "sharing-of-information", title: "3. Sharing of Information" },
  { id: "data-security", title: "4. Data Security" },
  { id: "your-rights-choices", title: "5. Your Rights and Choices" },
  { id: "cookies-policy", title: "6. Cookies Policy" },
  { id: "third-party-links", title: "7. Third-Party Links" },
  { id: "childrens-privacy", title: "8. Children's Privacy" },
  { id: "data-retention", title: "9. Data Retention" },
  { id: "changes-to-policy", title: "10. Changes to This Policy" },
  { id: "contact-us", title: "11. Contact Us" },
];

const breadcrumbSchema = buildBreadcrumbSchema([
  { name: "Home", path: "/" },
  { name: "Privacy Policy", path: "/privacy" },
]);

export default function PrivacyPolicyPage() {
  return (
    <>
      <JsonLd data={breadcrumbSchema} />

      <LegalPageLayout
        currentPath="/privacy"
        badgeLabel="Privacy Policy"
        title="Privacy Policy – OneListy"
        subtitle="At OneListy, we value your privacy and are committed to protecting your personal information. By accessing or using OneListy, you agree to the practices described below."
        lastUpdated="December 15, 2026"
        tocItems={tableOfContents}
      >
        {/* Quick Summary Card */}
        <div className="bg-indigo-50/70 border border-indigo-100 rounded-2xl p-6 sm:p-7 shadow-2xs">
          <h2 className="text-base sm:text-lg font-bold text-slate-900 mb-3.5">
            Quick Summary
          </h2>
          <ul className="space-y-2.5">
            {quickSummary.map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-sm text-slate-700 font-medium">
                <CheckCircle2 size={17} className="text-emerald-600 shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Section 1 */}
        <LegalSectionCard id="information-we-collect" number="01" title="Information We Collect">
          <p>
            We collect information that you voluntarily provide when registering an account, submitting a business listing, interacting with our platform, or contacting our support team.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
            <div className="bg-slate-50/80 border border-slate-200/70 rounded-xl p-4 space-y-2">
              <h3 className="text-sm font-bold text-slate-900">Personal Information</h3>
              <ul className="list-disc pl-5 space-y-1 text-sm text-slate-600">
                <li>Full name</li>
                <li>Email address</li>
                <li>Phone number</li>
                <li>Account login credentials</li>
                <li>Profile information</li>
              </ul>
            </div>

            <div className="bg-slate-50/80 border border-slate-200/70 rounded-xl p-4 space-y-2">
              <h3 className="text-sm font-bold text-slate-900">Business Information</h3>
              <ul className="list-disc pl-5 space-y-1 text-sm text-slate-600">
                <li>Business name, address, and location</li>
                <li>Contact phone &amp; business email</li>
                <li>Website URL &amp; social media links</li>
                <li>Description, categories, and services</li>
                <li>Operating hours, logos, and photos</li>
              </ul>
            </div>

            <div className="bg-slate-50/80 border border-slate-200/70 rounded-xl p-4 space-y-2">
              <h3 className="text-sm font-bold text-slate-900">Usage Information</h3>
              <ul className="list-disc pl-5 space-y-1 text-sm text-slate-600">
                <li>Pages and business listings visited</li>
                <li>Search queries and filters used</li>
                <li>Clicks, interactions, and referral sources</li>
                <li>Time spent on different pages</li>
              </ul>
            </div>

            <div className="bg-slate-50/80 border border-slate-200/70 rounded-xl p-4 space-y-2">
              <h3 className="text-sm font-bold text-slate-900">Device &amp; Technical Information</h3>
              <ul className="list-disc pl-5 space-y-1 text-sm text-slate-600">
                <li>IP address, browser type and version</li>
                <li>Operating system and device type</li>
                <li>Referral URLs, date, and visit timestamps</li>
              </ul>
            </div>
          </div>

          <div className="bg-slate-50/80 border border-slate-200/70 rounded-xl p-4 space-y-1.5">
            <h3 className="text-sm font-bold text-slate-900">Cookies and Similar Technologies</h3>
            <p className="text-sm text-slate-600">
              We use cookies and similar technologies to maintain login sessions, remember preferences, understand website traffic, and improve platform functionality. Business information submitted for public listings may be displayed publicly so customers can discover and contact your business.
            </p>
          </div>
        </LegalSectionCard>

        {/* Section 2 */}
        <LegalSectionCard id="how-we-use-information" number="02" title="How We Use Your Information">
          <p>OneListy uses collected information for the following purposes:</p>
          <ul className="list-disc pl-6 space-y-2">
            <li>To create and manage user accounts</li>
            <li>To publish, verify, and manage business listings</li>
            <li>To help customers discover local businesses and services</li>
            <li>To improve website functionality and user experience</li>
            <li>To verify featured plan payments and manage active subscriptions</li>
            <li>To send account verification, payment status, and transactional emails</li>
            <li>To respond to customer inquiries and support requests</li>
            <li>To detect fraudulent activity, spam, and unauthorized access</li>
            <li>To analyze website traffic and platform performance</li>
            <li>To send promotional offers, updates, and marketing communications where permitted and with applicable consent</li>
            <li>To comply with applicable legal and regulatory requirements</li>
          </ul>
        </LegalSectionCard>

        {/* Section 3 */}
        <LegalSectionCard id="sharing-of-information" number="03" title="Sharing of Information">
          <p>
            We respect your privacy and do not sell, rent, or trade your personal information to third parties. However, we may share certain information in the following circumstances:
          </p>
          <div className="space-y-4">
            <div className="bg-slate-50/70 border border-slate-200/70 rounded-xl p-4 space-y-1.5">
              <h3 className="text-sm font-bold text-slate-900">Public Business Listings</h3>
              <p className="text-sm text-slate-600">
                Business information submitted for publication is made publicly available on OneListy. Visitors may view business details and contact businesses directly.
              </p>
            </div>
            <div className="bg-slate-50/70 border border-slate-200/70 rounded-xl p-4 space-y-2">
              <h3 className="text-sm font-bold text-slate-900">Trusted Service Providers</h3>
              <p className="text-sm text-slate-600">
                We may work with trusted third-party service providers to operate our platform, including:
              </p>
              <ul className="list-disc pl-5 space-y-1 text-sm text-slate-600">
                <li>Email delivery and transactional notification services</li>
                <li>Website hosting, database, and cloud storage infrastructure providers</li>
                <li>Analytics, security, and fraud prevention services</li>
              </ul>
              <p className="text-xs sm:text-sm text-slate-500 pt-1">
                For optional featured plan upgrades, UPI payment verification details (such as UTR reference numbers and optional payment screenshots) are reviewed securely by our administrative team. Service providers process information only as necessary under confidentiality obligations.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-slate-50/70 border border-slate-200/70 rounded-xl p-4 space-y-1.5">
                <h3 className="text-sm font-bold text-slate-900">Legal Requirements</h3>
                <p className="text-sm text-slate-600">
                  We may disclose information when required by applicable laws, court orders, government authorities, or legal proceedings, or to protect our legal rights and platform security.
                </p>
              </div>
              <div className="bg-slate-50/70 border border-slate-200/70 rounded-xl p-4 space-y-1.5">
                <h3 className="text-sm font-bold text-slate-900">Business Transfers</h3>
                <p className="text-sm text-slate-600">
                  If OneListy undergoes a merger, acquisition, restructuring, or sale of business assets, relevant information may be transferred as part of that transaction under applicable privacy laws.
                </p>
              </div>
            </div>
          </div>
        </LegalSectionCard>

        {/* Section 4 */}
        <LegalSectionCard id="data-security" number="04" title="Data Security">
          <p>
            We take reasonable technical and organizational measures to protect your personal information against unauthorized access, disclosure, modification, loss, and misuse. Our security practices include:
          </p>
          <ul className="list-disc pl-6 space-y-2">
            <li>HTTPS encryption for secure website communication</li>
            <li>Secure password storage using appropriate password hashing methods</li>
            <li>Restricted access to databases and user information via row-level access controls</li>
            <li>Security monitoring and vulnerability assessments</li>
            <li>Regular data backups where supported and access controls for authorized personnel</li>
          </ul>
          <p className="text-slate-500 text-sm">
            Although we take reasonable steps to protect your information, no online platform or electronic storage system can guarantee complete security.
          </p>
        </LegalSectionCard>

        {/* Section 5 */}
        <LegalSectionCard id="your-rights-choices" number="05" title="Your Rights and Choices">
          <p>
            Depending on applicable privacy and data protection laws, you may have the following rights regarding your personal information:
          </p>
          <ul className="list-disc pl-6 space-y-2">
            <li><strong className="text-slate-900 font-semibold">Right to Access:</strong> You may request information about the personal data we collect and process about you.</li>
            <li><strong className="text-slate-900 font-semibold">Right to Correction:</strong> You may request corrections to inaccurate, outdated, or incomplete information.</li>
            <li><strong className="text-slate-900 font-semibold">Right to Deletion:</strong> You may request deletion of your account and personal information, subject to applicable legal obligations and legitimate data retention requirements.</li>
            <li><strong className="text-slate-900 font-semibold">Right to Withdraw Consent:</strong> Where processing is based on consent, you may withdraw your consent at any time.</li>
            <li><strong className="text-slate-900 font-semibold">Marketing Preferences:</strong> You can unsubscribe from promotional emails using the unsubscribe link or by contacting us.</li>
          </ul>
          <p className="text-slate-500 text-sm">
            To exercise any of your privacy rights, contact us at{" "}
            <a href="mailto:info@onelisty.com" className="text-indigo-600 font-semibold hover:underline">
              info@onelisty.com
            </a>
            . We will review and respond within the timeframes required by applicable law.
          </p>
        </LegalSectionCard>

        {/* Section 6 */}
        <LegalSectionCard id="cookies-policy" number="06" title="Cookies Policy">
          <p>
            OneListy uses cookies and similar technologies to improve website functionality and understand visitor activity. We may use the following types of cookies:
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            <div className="bg-slate-50/80 border border-slate-200/70 rounded-xl p-4 space-y-1">
              <h3 className="text-sm font-bold text-slate-900">Essential Cookies</h3>
              <p className="text-xs sm:text-sm text-slate-600">
                Necessary for authentication, security, and core site navigation.
              </p>
            </div>
            <div className="bg-slate-50/80 border border-slate-200/70 rounded-xl p-4 space-y-1">
              <h3 className="text-sm font-bold text-slate-900">Analytics Cookies</h3>
              <p className="text-xs sm:text-sm text-slate-600">
                Help us understand website traffic, behavior, and platform performance.
              </p>
            </div>
            <div className="bg-slate-50/80 border border-slate-200/70 rounded-xl p-4 space-y-1">
              <h3 className="text-sm font-bold text-slate-900">Preference Cookies</h3>
              <p className="text-xs sm:text-sm text-slate-600">
                Remember selected locations, search filters, and display choices.
              </p>
            </div>
          </div>
          <p className="text-slate-500 text-sm">
            You can manage or disable cookies through your browser settings; however, disabling certain cookies may affect website functionality. Where required, we will request consent before using non-essential cookies.
          </p>
        </LegalSectionCard>

        {/* Section 7 */}
        <LegalSectionCard id="third-party-links" number="07" title="Third-Party Links">
          <p>
            OneListy may contain links to external websites, business websites, social media platforms, and third-party services. These websites operate independently and have their own privacy policies and terms of service. We are not responsible for the privacy practices, content, or security of external websites and recommend reviewing their privacy policies before sharing personal information with them.
          </p>
        </LegalSectionCard>

        {/* Section 8 */}
        <LegalSectionCard id="childrens-privacy" number="08" title="Children's Privacy">
          <p>
            OneListy is intended for individuals aged 18 years and above. We do not knowingly collect personal information from children under the age of 18. If we become aware that personal information has been collected from a child without appropriate authorization, we will take reasonable steps to investigate and delete such information as required by applicable law. If you believe a child has provided personal information to us, please contact us at{" "}
            <a href="mailto:info@onelisty.com" className="text-indigo-600 font-semibold hover:underline">
              info@onelisty.com
            </a>
            .
          </p>
        </LegalSectionCard>

        {/* Section 9 */}
        <LegalSectionCard id="data-retention" number="09" title="Data Retention">
          <p>We retain personal information only for as long as reasonably necessary to:</p>
          <ul className="list-disc pl-6 space-y-2">
            <li>Provide our services and maintain user accounts</li>
            <li>Manage business listings and platform operations</li>
            <li>Fulfil contractual and legal obligations</li>
            <li>Resolve disputes and enforce our agreements</li>
            <li>Prevent fraud and maintain platform security</li>
          </ul>
          <p className="text-slate-500 text-sm">
            When information is no longer required, we will take reasonable steps to delete or anonymize it, subject to applicable legal requirements.
          </p>
        </LegalSectionCard>

        {/* Section 10 */}
        <LegalSectionCard id="changes-to-policy" number="10" title="Changes to This Policy">
          <p>
            We may update this Privacy Policy from time to time to reflect changes in our platform, services, business practices, or applicable laws. Whenever we make significant changes, we may notify users through our website or registered email addresses where appropriate. The latest revision date will always be displayed at the top of this page, and we encourage you to review this Privacy Policy periodically.
          </p>
        </LegalSectionCard>

        {/* Section 11 */}
        <LegalSectionCard id="contact-us" number="11" title="Contact Us">
          <p>
            If you have questions, concerns, feedback, or requests regarding this Privacy Policy or the handling of your personal information, please contact us:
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
              href="/terms"
              className="inline-flex items-center gap-1.5 text-indigo-600 hover:text-indigo-700 font-bold text-sm"
            >
              <span>Read Terms of Service</span>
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

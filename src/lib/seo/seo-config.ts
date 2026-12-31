export const SEO_CONFIG = {
  siteName: "OneListy",
  siteTagline: "Free Business Listing Site in India",
  siteUrl: process.env.NEXT_PUBLIC_APP_URL!,
  email: "info@onelisty.com",
  address: {
    streetAddress: "Katargam",
    city: "Surat",
    region: "Gujarat",
    postalCode: "395004",
    country: "IN",
  },
  socialLinks: [
    "https://www.facebook.com/people/One-Listy/61597522181302/",
    "https://www.instagram.com/one.listy",
    "https://x.com/One_Listy",
    "https://www.linkedin.com/company/one-listy/",
  ],
  defaultTitle: "Free Business Listing Site in India | OneListy",
  defaultDescription:
    "List your business free and find verified local businesses across India. Browse restaurants, doctors, hotels and services by city on OneListy.",
  defaultKeywords: [
    "business listing india",
    "free business listing site",
    "local business directory india",
    "business directory india",
    "OneListy",
  ],
  defaultImage: "/images/brand-logo-main.png",
  defaultImageAlt: "OneListy — Free Business Listing Site in India",
} as const;

export const STATIC_PAGE_SEO_FALLBACK: Record<
  string,
  { title: string; description: string; keywords?: string[] }
> = {
  "/": {
    title: "Free Business Listing Site in India | OneListy",
    description:
      "List your business free and find verified local businesses across India. Browse restaurants, doctors, hotels and services by city on OneListy.",
  },
  "/listings": {
    title: "Business Listings in India – Search by City & Category | OneListy",
    description:
      "Search verified business listings across India. Filter by city and category, compare ratings and contact businesses directly.",
    keywords: [
      "business listing india",
      "business listing website",
      "local business listing india",
      "free business listing",
      "indian business directory",
      "OneListy",
    ],
  },
  "/categories": {
    title: "All Business Categories in India | OneListy",
    description:
      "Explore all business categories across India: restaurants, healthcare, real estate, IT, education and more. Find trusted local businesses in your city.",
    keywords: [
      "business categories india",
      "business listing categories",
      "local business types india",
      "business directory categories",
      "free business listing sites",
      "free business listing sites in india",
      "indian business directory",
    ],
  },
  "/featured": {
    title: "Featured Business Listings in India | OneListy",
    description:
      "Discover top-rated, verified and promoted businesses across India. Compare ratings, services and contact details in one place.",
  },
  "/blog": {
    title: "Business Listing & Local SEO Blog | OneListy",
    description:
      "Practical guides on business listings, local SEO, Google Business Profile and growing your business online in India.",
  },
  "/advertise": {
    title: "Advertise Your Business in India | OneListy",
    description:
      "Get featured listing placement on OneListy and reach customers searching in your city. See advertising plans and pricing.",
  },
  "/advertise/banner-ads": {
    title: "Banner Advertising – Custom Display Ads | OneListy",
    description:
      "Promote your business with targeted Header, Footer, Sidebar, or Blog banner ad placements across India on OneListy.",
  },
  "/about": {
    title: "About OneListy – India's Business Directory",
    description:
      "OneListy helps Indian businesses get discovered online and helps customers find trusted local services in their city.",
  },
  "/contact": {
    title: "Contact Us | OneListy",
    description:
      "Questions about listings, verification or advertising? Contact the OneListy team. We reply within 24 hours.",
  },
  "/privacy": {
    title: "Privacy Policy & User Data Protection | OneListy",
    description:
      "How OneListy collects, stores, and safeguards personal and business listing information, including user privacy rights, security, and cookies.",
  },
  "/terms": {
    title: "Terms of Service & Business Listing Rules | OneListy",
    description:
      "Terms and conditions governing the use of OneListy, including business listing standards, user account responsibilities, and promotional plan policies.",
  },
};

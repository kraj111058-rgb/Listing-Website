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
    "https://facebook.com/onelisty",
    "https://instagram.com/onelisty",
    "https://twitter.com/onelisty",
    "https://linkedin.com/company/onelisty",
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

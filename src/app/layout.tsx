import Providers from "@/app/providers";
import { JsonLd, ScrollToTop } from "@/components/common";
import {
  SEO_CONFIG,
  buildOrganizationSchema,
  buildPageMetadata,
} from "@/lib/seo";
import { cn } from "@/lib/utils";
import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Sora } from "next/font/google";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
});

const sora = Sora({
  subsets: ["latin"],
  variable: "--font-heading",
});

export const metadata: Metadata = {
  metadataBase: new URL(SEO_CONFIG.siteUrl),
  applicationName: SEO_CONFIG.siteName,
  ...buildPageMetadata({
    title: SEO_CONFIG.defaultTitle,
    description: SEO_CONFIG.defaultDescription,
    path: "/",
  }),
  icons: {
    icon: [
      {
        url: SEO_CONFIG.defaultImage,
        type: "image/png",
      },
    ],
  },
  verification: {
    google: "BKLAKUI-WpXZWBtXwyqEaXpHA7DRqiybB_gzD7ADmJ8",
  },
};

const organizationSchema = buildOrganizationSchema();

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  
  return (
    <html 
      lang="en" 
      className={cn("antialiased", plusJakartaSans.variable, sora.variable, "font-sans")}
    >
      <body className="min-h-screen bg-white text-slate-900">
        <JsonLd data={organizationSchema} />
        <Providers>
          <ScrollToTop />
          {children}
        </Providers>
      </body>
    </html>
  );
} 
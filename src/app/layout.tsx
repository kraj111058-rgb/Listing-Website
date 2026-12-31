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
import Script from "next/script";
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
    other: {
      "msvalidate.01": "39962B4565C1560B976935419B39F860",
    },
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
      <head>
        <Script
          id="gtm-script"
          strategy="beforeInteractive"
          src="https://www.googletagmanager.com/gtm.js?id=GTM-TW6TCCF2"
        />
        <Script id="gtm-init" strategy="beforeInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
          `}
        </Script>
      </head>
      <body className="min-h-screen bg-white text-slate-900">
        <Script id="microsoft-clarity" strategy="afterInteractive">
          {`
            (function(c,l,a,r,i,t,y){
                c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
                t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
                y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
            })(window, document, "clarity", "script", "101sic2w4a0");
          `}
        </Script>
        <JsonLd data={organizationSchema} />
        <Providers>
          <ScrollToTop />
          {children}
        </Providers>
      </body>
    </html>
  );
} 
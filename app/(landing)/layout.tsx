import { Metadata } from "next";
import NextTopLoader from "nextjs-toploader";

import Footer from "@/components/layout/footer";
import Header from "@/components/layout/header";
import QuoteDock from "@/components/quote/quote-dock";
import QuoteSheet from "@/components/quote/quote-sheet";
import { Toaster } from "@/components/ui/sonner";
import QuoteProvider from "@/context/quote-context";
import { inCity, site } from "@/lib/site";

const title = `Sanitary Wares & Bathroom Fittings${inCity} | ${site.name}`;
const description = `Toilets, basins, jacuzzis, showers, taps, mirrors and bathroom accessories${inCity}. See prices in naira and ask about any piece on WhatsApp.`;

// The share image comes from opengraph-image.tsx, and each page sets its own
// canonical URL, so neither is configured here.
export const metadata: Metadata = {
  title: {
    default: title,
    template: `%s | ${site.name}`,
  },
  description,

  keywords: [
    "luxury bathrooms",
    "bathroom fixtures",
    "sanitary wares",
    "toilets",
    "sinks",
    "jacuzzi",
    "shelves",
    "bathroom accessories",
  ],

  authors: [{ name: "Classic Luxury Bathrooms Ltd." }],
  creator: "Classic Luxury Bathrooms Ltd.",
  publisher: "Classic Luxury Bathrooms Ltd.",

  metadataBase: new URL(site.url),

  openGraph: {
    title,
    description,
    url: site.url,
    siteName: site.name,
    locale: "en_NG",
    type: "website",
  },

  twitter: {
    card: "summary_large_image",
    title,
    description,
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function LandingLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <QuoteProvider>
      <main className="flex min-h-svh flex-col">
        <NextTopLoader color="var(--brass)" showSpinner={false} />
        <Header />
        <div className="flex grow flex-col">{children}</div>
        <Footer />
      </main>
      <QuoteSheet />
      <QuoteDock />
      <Toaster position="top-center" />
    </QuoteProvider>
  );
}

import { Metadata } from "next";

import { getCategoryIndex } from "@/actions/category";
import { getProducts } from "@/actions/products";
import Categories from "@/components/landing/categories";
import Contact from "@/components/landing/contact";
import Featured from "@/components/landing/featured";
import Hero from "@/components/landing/hero";
import QuoteBand from "@/components/landing/quote-band";
import Showroom from "@/components/landing/showroom";
import { MAX_FEATURED, site } from "@/lib/site";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

// Served from the cache and rebuilt at most once an hour as a safety net;
// edits in the dashboard refresh it straight away.
export const revalidate = 3600;

export default async function Home() {
  const [{ data: featured }, categories] = await Promise.all([
    getProducts({ featured: true, pageSize: MAX_FEATURED }),
    getCategoryIndex(),
  ]);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "HomeGoodsStore",
    name: site.legalName,
    url: site.url,
    image: `${site.url}/images/hero-image.jpg`,
    telephone: site.phone,
    ...(site.email && { email: site.email }),
    openingHours: site.hours.map((h) => h.schema),
    address: {
      "@type": "PostalAddress",
      addressCountry: "NG",
      ...(site.address && {
        streetAddress: site.address.street,
        addressLocality: site.address.city,
        addressRegion: site.address.state,
      }),
    },
  };

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <Hero />
      <Categories categories={categories} />
      <Featured featured={featured} />
      <QuoteBand />
      <Contact />
      <Showroom />
    </div>
  );
}

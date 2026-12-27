import { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";

import { getProduct, getProducts } from "@/actions/products";
import ProductCard from "@/components/product-card";
import AddToQuote from "@/components/quote/add-to-quote";
import { buttonVariants } from "@/components/ui/button";
import WhatsAppIcon from "@/components/whatsapp-icon";
import { imageUrl, site } from "@/lib/site";
import { cn, formatter } from "@/lib/utils";
import { productMessage, productUrl, whatsappLink } from "@/lib/whatsapp";

type Props = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const product = await getProduct(id);

  if (!product) return { title: "Product not found" };

  const description =
    product.description || `${product.name} — ${product.category.label} from ${site.name}.`;

  return {
    title: product.name,
    description,
    alternates: { canonical: productUrl(product.id) },
    openGraph: {
      title: product.name,
      description,
      url: productUrl(product.id),
      siteName: site.name,
      locale: "en_NG",
      type: "website",
      images: [{ url: imageUrl(product.image), width: 400, height: 400, alt: product.name }],
    },
    twitter: {
      card: "summary",
      title: product.name,
      description,
      images: [imageUrl(product.image)],
    },
  };
}

export default async function ProductPage({ params }: Props) {
  const { id } = await params;
  const product = await getProduct(id);

  if (!product) notFound();

  const { data: related } = await getProducts({ category: product.category.value, pageSize: 5 });
  const more = related.filter((p) => p.id !== product.id).slice(0, 4);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    image: imageUrl(product.image),
    description: product.description,
    category: product.category.label,
    offers: {
      "@type": "Offer",
      price: product.price,
      priceCurrency: "NGN",
      url: productUrl(product.id),
      seller: { "@type": "Organization", name: site.legalName },
    },
  };

  const categoryHref = `/products?category=${product.category.value}`;

  return (
    <div className="grow bg-porcelain">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <div className="mx-auto w-full max-w-7xl px-4 py-6 md:px-8 md:py-10">
        <nav aria-label="Breadcrumb">
          <ol className="flex min-w-0 items-center gap-1.5 text-xs text-ink-soft">
            <li>
              <Link href="/products" className="hover:text-verde hover:underline underline-offset-4">
                Catalogue
              </Link>
            </li>
            <ChevronRight aria-hidden="true" className="size-3 shrink-0" />
            <li>
              <Link href={categoryHref} className="hover:text-verde hover:underline underline-offset-4">
                {product.category.label}
              </Link>
            </li>
            <ChevronRight aria-hidden="true" className="size-3 shrink-0" />
            <li aria-current="page" className="truncate text-ink">
              {product.name}
            </li>
          </ol>
        </nav>

        <div className="mt-6 grid gap-8 md:mt-10 md:grid-cols-[minmax(0,32rem)_1fr] md:gap-12 lg:gap-20">
          <div className="relative aspect-square overflow-hidden rounded-sm bg-white ring-1 ring-stone">
            <Image
              preload
              fill
              src={imageUrl(product.image)}
              alt={product.name}
              sizes="(max-width: 768px) 100vw, 512px"
              className="object-cover"
            />
          </div>

          <div className="flex flex-col gap-6 md:py-2">
            <Link
              href={categoryHref}
              className="self-start text-[0.6875rem] font-medium uppercase tracking-[0.22em] text-brass-deep hover:underline underline-offset-4"
            >
              {product.category.label}
            </Link>
            <h1 className="font-display text-4xl leading-[1.02] text-verde md:text-6xl">
              {product.name}
            </h1>
            <p className="flex items-baseline gap-3">
              <span className="text-2xl tabular-nums text-ink md:text-3xl">
                {formatter.format(product.price)}
              </span>
              <span className="text-[0.6875rem] uppercase tracking-[0.18em] text-ink-soft">
                Listed price
              </span>
            </p>
            {product.description && (
              <p className="max-w-prose leading-relaxed whitespace-pre-line text-ink-soft">
                {product.description}
              </p>
            )}

            <div className="flex flex-col gap-3 border-t border-stone pt-6 sm:flex-row sm:flex-wrap">
              <a
                href={whatsappLink(productMessage(product))}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(buttonVariants({ variant: "whatsapp", size: "xl" }))}
              >
                <WhatsAppIcon />
                Ask about this on WhatsApp
              </a>
              <AddToQuote product={product} size="xl" />
            </div>
            <p className="text-xs text-ink-soft">
              We&apos;ll confirm the current price, stock and delivery cost in the chat.
            </p>
          </div>
        </div>
      </div>

      {more.length > 0 && (
        <section className="mt-10 border-t border-stone bg-white py-16 md:mt-16 md:py-24">
          <div className="mx-auto w-full max-w-7xl px-4 md:px-8">
            <h2 className="border-b border-stone pb-6 font-display text-3xl leading-none text-verde md:text-5xl">
              More in {product.category.label}
            </h2>
            <div className="mt-8 grid gap-3 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4 lg:gap-6">
              {more.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

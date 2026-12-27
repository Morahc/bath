import Link from "next/link";
import { ArrowRight } from "lucide-react";

import ProductCard from "@/components/product-card";
import { Product } from "@/types";

type Props = {
  featured: Product[];
};

export default function Featured({ featured }: Props) {
  if (featured.length === 0) return null;

  return (
    <section id="featured" className="border-t border-stone bg-white py-16 md:py-28">
      <div className="mx-auto grid w-full max-w-7xl gap-8 px-4 md:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-16">
        <div className="space-y-4 border-b border-stone pb-6 lg:sticky lg:top-28 lg:self-start lg:border-b-0 lg:pb-0">
          <h2 className="font-display text-4xl leading-none text-verde md:text-6xl">
            Featured pieces
          </h2>
          <p className="max-w-sm text-sm leading-relaxed text-ink-soft md:text-base">
            Add what you like to your quote list, or tap the WhatsApp button to ask about one piece.
          </p>
          <Link
            href="/products"
            className="inline-flex items-center gap-2 rounded-sm text-sm font-medium text-verde underline-offset-4 hover:underline outline-none focus-visible:ring-2 focus-visible:ring-brass"
          >
            See all products
            <ArrowRight className="size-4" />
          </Link>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 sm:gap-5 lg:gap-6">
          {featured.map((item) => (
            <ProductCard key={item.id} product={item} />
          ))}
        </div>
      </div>
    </section>
  );
}

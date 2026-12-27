import Link from "next/link";
import { ArrowRight } from "lucide-react";

import ProductCard from "@/components/product-card";
import { buttonVariants } from "@/components/ui/button";
import WhatsAppIcon from "@/components/whatsapp-icon";
import { cn } from "@/lib/utils";
import { chatLink } from "@/lib/whatsapp";
import { Product } from "@/types";

type ProductListProps = {
  data: Product[];
};

export default function ProductList({ data }: ProductListProps) {
  if (data.length === 0) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-4 py-20 text-center">
        <h2 className="font-display text-3xl text-verde">Nothing in this category yet</h2>
        <p className="text-sm leading-relaxed text-ink-soft">
          Tell us what you&apos;re looking for on WhatsApp, or browse the rest of the catalogue.
        </p>
        <div className="flex flex-col gap-2 pt-2 sm:flex-row">
          <a
            href={chatLink}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(buttonVariants({ variant: "whatsapp", size: "xl" }))}
          >
            <WhatsAppIcon />
            Ask on WhatsApp
          </a>
          <Link href="/products" className={cn(buttonVariants({ size: "xl" }))}>
            See all products
            <ArrowRight />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="grid w-full gap-3 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 lg:gap-6">
      {data.map((item, index) => (
        <ProductCard key={item.id} product={item} eager={index < 3} headingLevel={2} />
      ))}
    </div>
  );
}

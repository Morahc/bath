import Link from "next/link";
import Image from "next/image";

import AddToQuote from "@/components/quote/add-to-quote";
import WhatsAppIcon from "@/components/whatsapp-icon";
import { imageUrl, productPath } from "@/lib/site";
import { formatter } from "@/lib/utils";
import { productMessage, whatsappLink } from "@/lib/whatsapp";
import { Product } from "@/types";

type Props = {
  product: Product;
  // Set for cards that start above the fold, so they are not lazy-loaded.
  eager?: boolean;
  // 2 where cards sit directly under the page title (the catalogue), else 3.
  headingLevel?: 2 | 3;
};

export default function ProductCard({ product, eager, headingLevel = 3 }: Props) {
  const href = productPath(product);
  const Heading = headingLevel === 2 ? "h2" : "h3";

  return (
    <article className="group grid grid-cols-[8rem_1fr] gap-4 overflow-hidden rounded-sm bg-white ring-1 ring-stone/80 sm:grid-cols-1 sm:gap-0">
      {/* On phones the image stretches to the card's height; from sm up it is square. */}
      <Link href={href} tabIndex={-1} aria-hidden="true" className="relative min-h-32 overflow-hidden sm:aspect-square sm:min-h-0">
        <Image
          src={imageUrl(product.image)}
          alt=""
          fill
          loading={eager ? "eager" : undefined}
          sizes="(max-width: 640px) 160px, (max-width: 1024px) 50vw, 400px"
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
        />
      </Link>
      <div className="flex min-w-0 flex-col gap-3 py-3 pr-3 sm:p-5 border-t">
        <div className="space-y-1">
          <p className="text-[0.625rem] font-medium uppercase tracking-[0.2em] text-brass-deep">
            {product.category.label}
          </p>
          <Heading className="line-clamp-2 text-[0.9375rem] leading-snug font-medium text-ink sm:text-base">
            <Link href={href} className="rounded-sm hover:text-verde outline-none focus-visible:ring-2 focus-visible:ring-brass">
              {product.name}
            </Link>
          </Heading>
          <p className="text-sm tabular-nums text-ink-soft">{formatter.format(product.price)}</p>
        </div>
        <div className="mt-auto flex items-center gap-1.5 sm:gap-2">
          <AddToQuote product={product} />
          <a
            href={whatsappLink(productMessage(product))}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Ask about ${product.name} on WhatsApp`}
            title="Ask on WhatsApp"
            className="grid size-6 shrink-0 place-items-center rounded-full bg-whatsapp text-verde transition-colors hover:bg-[#3ee07a] outline-none focus-visible:ring-2 focus-visible:ring-brass focus-visible:ring-offset-2 sm:size-10"
          >
            <WhatsAppIcon className="size-4 sm:size-5" />
          </a>
        </div>
      </div>
    </article>
  );
}

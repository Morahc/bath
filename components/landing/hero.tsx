import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import WhatsAppIcon from "@/components/whatsapp-icon";
import { cn } from "@/lib/utils";
import { chatLink } from "@/lib/whatsapp";

export default function Hero() {
  return (
    <section className="relative overflow-hidden bg-verde text-porcelain">
      <div className="mx-auto grid w-full max-w-7xl gap-14 px-4 pt-12 pb-16 md:px-8 md:pt-16 lg:grid-cols-[1.25fr_1fr] lg:items-center lg:gap-16 lg:py-20">
        <div className="flex flex-col gap-7">
          <p className="animate-rise text-[0.6875rem] font-medium uppercase tracking-[0.24em] text-brass md:text-xs">
            Sanitary wares &amp; bathroom fittings
          </p>
          <h1 className="animate-rise font-display text-[clamp(2.375rem,4.6vw,4.75rem)] leading-[0.98] [animation-delay:90ms]">
            Luxury bathroom fittings, <span className="block text-brass">one message away.</span>
          </h1>
          <p className="animate-rise max-w-lg text-base leading-relaxed text-porcelain/75 [animation-delay:180ms] md:text-lg">
            Toilets, basins, jacuzzis, taps, mirrors and accessories for homes, hotels and estates.
            Ask about any piece on WhatsApp and we&apos;ll reply with the price, availability and
            delivery.
          </p>
          <div className="animate-rise flex flex-col gap-3 [animation-delay:270ms] sm:flex-row">
            <a
              href={chatLink}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(buttonVariants({ variant: "whatsapp", size: "xl" }))}
            >
              <WhatsAppIcon />
              Chat on WhatsApp
            </a>
            <Link href="/products" className={cn(buttonVariants({ variant: "light", size: "xl" }))}>
              Browse the catalogue
              <ArrowRight />
            </Link>
          </div>
          <p className="animate-rise border-t border-porcelain/15 pt-6 text-[0.6875rem] uppercase tracking-[0.2em] text-porcelain/60 [animation-delay:360ms]">
            Warranty-backed <span className="px-2 text-brass">·</span> Careful delivery and setup
          </p>
        </div>

        {/* An arched frame, like the arched mirrors in the bathrooms we fit. */}
        <div className="relative mx-auto w-full max-w-88 sm:max-w-sm lg:max-w-[min(28rem,calc((100svh-12rem)*0.8))]">
          <div
            aria-hidden="true"
            className="absolute -inset-x-3 -top-3 bottom-0 rounded-t-full border border-b-0 border-brass/60 md:-inset-x-4 md:-top-4"
          />
          <div className="relative aspect-4/5 overflow-hidden rounded-t-full">
            <Image
              preload
              fill
              fetchPriority="high"
              src="/images/hero-image.jpg"
              alt="A bathroom with a white marble vanity, brushed nickel wall tap and a walk-in rain shower in dark stone tile"
              sizes="(max-width: 1024px) 384px, 448px"
              className="object-cover"
            />
            <div aria-hidden="true" className="animate-curtain absolute inset-0 origin-top bg-verde" />
          </div>
        </div>
      </div>
    </section>
  );
}

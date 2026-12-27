import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import WhatsAppIcon from "@/components/whatsapp-icon";
import { cn } from "@/lib/utils";
import { chatLink } from "@/lib/whatsapp";

export default function ProductNotFound() {
  return (
    <div className="grid grow place-items-center bg-porcelain px-4 py-24">
      <div className="max-w-md space-y-5 text-center">
        <h1 className="font-display text-4xl leading-tight text-verde md:text-5xl">
          This product is no longer listed
        </h1>
        <p className="leading-relaxed text-ink-soft">
          It may have sold out or been replaced. Send us the link or a photo on WhatsApp and
          we&apos;ll tell you what&apos;s available.
        </p>
        <div className="flex flex-col justify-center gap-2 pt-2 sm:flex-row">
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
            Browse the catalogue
            <ArrowRight />
          </Link>
        </div>
      </div>
    </div>
  );
}

"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import WhatsAppIcon from "@/components/whatsapp-icon";
import { useQuote } from "@/context/quote-context";
import { imageUrl, productPath } from "@/lib/site";
import { cn, formatter } from "@/lib/utils";
import { chatLink, quoteMessage, whatsappLink } from "@/lib/whatsapp";
import QuantityStepper from "./quantity-stepper";

const fieldClass = "bg-white h-11 md:text-sm";

export default function QuoteSheet() {
  const { open, setOpen, items, details, setQuantity, remove, setDetails, clear } = useQuote();
  const [sent, setSent] = useState(false);

  const message = quoteMessage(items, details);
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const units = items.reduce((sum, item) => sum + item.quantity, 0);

  function handleOpenChange(next: boolean) {
    setOpen(next);
    if (!next) setSent(false);
  }

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <SheetContent className="w-full gap-0 bg-porcelain p-0 sm:max-w-md">
        <SheetHeader className="gap-1 border-b border-stone px-5 pt-7 pb-5 md:px-7">
          <p className="text-[0.6875rem] font-medium uppercase tracking-[0.22em] text-brass-deep">
            Request a quote
          </p>
          <SheetTitle className="font-display text-[2rem] leading-tight font-normal text-verde">
            Your quote list
          </SheetTitle>
          <SheetDescription className="text-sm text-ink-soft tabular-nums">
            {items.length
              ? `${items.length} ${items.length === 1 ? "fitting" : "fittings"} · ${units} ${units === 1 ? "unit" : "units"}`
              : "Nothing added yet."}
          </SheetDescription>
        </SheetHeader>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col justify-center gap-5 px-5 py-10 md:px-7">
            <p className="font-display text-3xl leading-tight text-verde">
              Start with a fitting, or just say hello.
            </p>
            <p className="text-sm leading-relaxed text-ink-soft">
              Add pieces from the catalogue and we&apos;ll price them together. Or message us on
              WhatsApp with what you need. A list, a photo or a floor plan all work.
            </p>
            <div className="flex flex-col gap-2 pt-2">
              <Link
                href="/products"
                onClick={() => setOpen(false)}
                className={cn(buttonVariants({ size: "xl" }))}
              >
                Browse the catalogue
                <ArrowRight />
              </Link>
              <a
                href={chatLink}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(buttonVariants({ variant: "whatsapp", size: "xl" }))}
              >
                <WhatsAppIcon />
                Chat on WhatsApp
              </a>
            </div>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto">
              <ol className="divide-y divide-stone border-b border-stone">
                {items.map((item, index) => (
                  <li
                    key={item.id}
                    className="grid grid-cols-[1.25rem_4rem_1fr] items-start gap-3 px-5 py-4 md:px-7"
                  >
                    <span className="pt-0.5 text-sm font-medium text-brass-deep tabular-nums">
                      {index + 1}
                    </span>
                    <Link
                      href={productPath(item)}
                      onClick={() => setOpen(false)}
                      className="relative size-16 overflow-hidden rounded-sm bg-white ring-1 ring-stone"
                      aria-label={`View ${item.name}`}
                    >
                      <Image
                        src={imageUrl(item.image)}
                        alt=""
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    </Link>
                    <div className="min-w-0 space-y-2.5">
                      <div>
                        <p className="truncate text-[0.9375rem] font-medium text-ink">{item.name}</p>
                        <p className="text-xs text-ink-soft tabular-nums">
                          {item.category} · {formatter.format(item.price)} each
                        </p>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <QuantityStepper
                          value={item.quantity}
                          onChange={(quantity) => setQuantity(item.id, quantity)}
                          label={item.name}
                        />
                        <button
                          type="button"
                          onClick={() => remove(item.id)}
                          className="rounded-sm text-xs text-ink-soft underline underline-offset-4 hover:text-verde outline-none focus-visible:ring-2 focus-visible:ring-brass"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ol>

              <div role="group" aria-labelledby="quote-details" className="space-y-4 px-5 py-6 md:px-7">
                <h3 id="quote-details" className="text-sm font-medium text-ink">
                  Your details <span className="font-normal text-ink-soft">(optional)</span>
                </h3>
                <div className="space-y-1.5">
                  <Label htmlFor="quote-name" className="text-xs text-ink-soft">
                    Name
                  </Label>
                  <Input
                    id="quote-name"
                    autoComplete="name"
                    placeholder="e.g. Chiamaka Obi"
                    value={details.name}
                    onChange={(e) => setDetails({ name: e.target.value })}
                    className={fieldClass}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="quote-location" className="text-xs text-ink-soft">
                    Deliver to
                  </Label>
                  <Input
                    id="quote-location"
                    autoComplete="address-level2"
                    placeholder="e.g. Lekki Phase 1, Lagos"
                    value={details.location}
                    onChange={(e) => setDetails({ location: e.target.value })}
                    className={fieldClass}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="quote-note" className="text-xs text-ink-soft">
                    Anything else we should know?
                  </Label>
                  <Textarea
                    id="quote-note"
                    placeholder="e.g. Fitting out a 4-bedroom duplex, need everything by March."
                    value={details.note}
                    onChange={(e) => setDetails({ note: e.target.value })}
                    className="min-h-20 bg-white md:text-sm"
                  />
                </div>
              </div>

              <section aria-labelledby="quote-preview" className="px-5 pb-8 md:px-7">
                <h3 id="quote-preview" className="text-sm font-medium text-ink">
                  Message preview
                </h3>
                <p className="mt-0.5 text-xs text-ink-soft">
                  This is exactly what we&apos;ll receive on WhatsApp.
                </p>
                <MessagePreview text={message} />
              </section>
            </div>

            <div className="space-y-3 border-t border-stone bg-white px-5 pt-4 pb-5 md:px-7">
              <div className="flex items-baseline justify-between text-sm">
                <span className="text-ink-soft">Listed total</span>
                <span className="font-medium tabular-nums text-ink">{formatter.format(total)}</span>
              </div>
              <a
                href={whatsappLink(message)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setSent(true)}
                className={cn(buttonVariants({ variant: "whatsapp", size: "xl" }), "w-full")}
              >
                <WhatsAppIcon />
                Send on WhatsApp
              </a>
              {sent ? (
                <p className="text-center text-xs text-ink-soft">
                  Sent your list?{" "}
                  <button
                    type="button"
                    onClick={() => {
                      clear();
                      setSent(false);
                    }}
                    className="rounded-sm font-medium text-verde underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-brass"
                  >
                    Clear it
                  </button>
                </p>
              ) : (
                <p className="text-center text-xs text-ink-soft">
                  We&apos;ll confirm prices, stock and delivery in the chat.
                </p>
              )}
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}

// Renders WhatsApp's *bold* markup so the preview matches what arrives.
function MessagePreview({ text }: { text: string }) {
  return (
    <div className="mt-3 rounded-md bg-stone/60 p-3">
      <div className="ml-auto max-w-[94%] rounded-lg rounded-tr-none bg-[#dff3e5] px-3.5 py-2.5 text-[0.8125rem] leading-relaxed whitespace-pre-wrap text-ink shadow-xs [overflow-wrap:anywhere]">
        {text.split(/(\*[^*\n]+\*)/g).map((part, i) =>
          part.length > 2 && part.startsWith("*") && part.endsWith("*") ? (
            <strong key={i} className="font-semibold">
              {part.slice(1, -1)}
            </strong>
          ) : (
            part
          ),
        )}
      </div>
    </div>
  );
}

"use client";

import Link from "next/link";
import { ArrowUpRight, Phone } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import WhatsAppIcon from "@/components/whatsapp-icon";
import { navLinks, phoneHref, site } from "@/lib/site";
import { cn } from "@/lib/utils";
import { chatLink } from "@/lib/whatsapp";

type Props = {
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
};

export function MobileMenu({ open, setOpen }: Props) {
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent side="top" className="gap-0 bg-porcelain">
        <SheetHeader className="px-5 pt-5 pb-2">
          <SheetTitle className="text-[0.6875rem] font-medium uppercase tracking-[0.22em] text-brass-deep">
            {site.name}
          </SheetTitle>
          <SheetDescription className="sr-only">Site navigation and contact options</SheetDescription>
        </SheetHeader>

        <ul className="divide-y divide-stone border-b border-stone px-5">
          {navLinks.map(({ href, label }) => (
            <li key={href}>
              <Link
                href={href}
                onClick={() => setOpen(false)}
                className="flex items-center justify-between py-4 font-display text-3xl text-verde"
              >
                {label}
                <ArrowUpRight className="size-5 stroke-1 text-brass-deep" />
              </Link>
            </li>
          ))}
        </ul>

        <div className="space-y-3 px-5 pt-5 pb-6">
          <a
            href={chatLink}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(buttonVariants({ variant: "whatsapp", size: "xl" }), "w-full")}
          >
            <WhatsAppIcon />
            Chat on WhatsApp
          </a>
          <a
            href={phoneHref}
            className={cn(
              buttonVariants({ variant: "outline", size: "xl" }),
              "w-full border-verde/25 bg-transparent text-verde",
            )}
          >
            <Phone />
            Call {site.phone}
          </a>
          <p className="pt-1 text-center text-xs text-ink-soft">
            {site.hours.map(({ days, time }) => `${days} ${time}`).join(" · ")}
          </p>
        </div>
      </SheetContent>
    </Sheet>
  );
}

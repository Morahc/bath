"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import { useState } from "react";

import QuoteButton from "@/components/quote/quote-button";
import { buttonVariants } from "@/components/ui/button";
import WhatsAppIcon from "@/components/whatsapp-icon";
import { navLinks } from "@/lib/site";
import { cn } from "@/lib/utils";
import { chatLink } from "@/lib/whatsapp";
import { MobileMenu } from "./menu";

export default function Header() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 w-full border-b border-stone bg-porcelain/90 backdrop-blur-md">
      <nav className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-6 px-4 md:h-20 md:px-8">
        <Link href="/" className="shrink-0 rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-brass">
          <Image
            preload
            src="/images/logo.png"
            alt="Classic Luxury Bathrooms — home"
            width={110}
            height={61}
            fetchPriority="high"
            className="h-10 w-auto md:h-12"
          />
        </Link>

        <ul className="hidden items-center gap-9 md:flex">
          {navLinks.map(({ href, label }) => (
            <li key={href}>
              <Link
                href={href}
                aria-current={pathname === href ? "page" : undefined}
                className="relative rounded-sm py-1 text-[0.8125rem] font-medium uppercase tracking-[0.16em] text-ink-soft transition-colors hover:text-verde aria-[current=page]:text-verde aria-[current=page]:after:absolute aria-[current=page]:after:inset-x-0 aria-[current=page]:after:-bottom-0.5 aria-[current=page]:after:h-px aria-[current=page]:after:bg-brass outline-none focus-visible:ring-2 focus-visible:ring-brass"
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-1 md:gap-3">
          <QuoteButton />
          <a
            href={chatLink}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              buttonVariants({ variant: "whatsapp" }),
              "hidden h-10 rounded-full px-5 md:inline-flex",
            )}
          >
            <WhatsAppIcon />
            Chat on WhatsApp
          </a>
          <button
            type="button"
            aria-label="Open menu"
            className="grid size-10 place-items-center rounded-full text-verde hover:bg-verde/6 md:hidden outline-none focus-visible:ring-2 focus-visible:ring-brass"
            onClick={() => setOpen(true)}
          >
            <Menu className="size-6 stroke-[1.5]" />
          </button>
        </div>
      </nav>
      <MobileMenu open={open} setOpen={setOpen} />
    </header>
  );
}

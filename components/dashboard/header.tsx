"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, LogOut, Menu } from "lucide-react";
import { useState, useTransition } from "react";

import { logout } from "@/actions/auth";
import { cn } from "@/lib/utils";
import { DashboardMenu, dashboardLinks } from "./dashboard-menu";

const barLink =
  "inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-sm transition-colors outline-none focus-visible:ring-2 focus-visible:ring-brass";

// Solid verde, unlike the public site's light header, so admin mode is
// unmistakable at a glance.
export default function DashboardHeader() {
  const [open, setOpen] = useState(false);
  const [signingOut, startSignOut] = useTransition();
  const pathname = usePathname();

  const signOut = () => startSignOut(() => logout());

  return (
    <header className="sticky top-0 z-50 w-full bg-verde text-porcelain">
      <nav className="mx-auto flex h-14 w-full max-w-7xl items-center gap-6 px-4 md:h-16 md:px-6">
        <Link
          href="/dashboard/products"
          className="flex shrink-0 items-center gap-3 rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-brass"
        >
          <Image
            src="/images/logo.png"
            alt="Classic Luxury Bathrooms dashboard"
            width={110}
            height={61}
            className="h-8 w-auto invert md:h-9"
          />
          <span className="text-[0.6875rem] font-medium uppercase tracking-[0.22em] text-brass">
            Dashboard
          </span>
        </Link>

        <ul className="hidden items-center gap-1 md:flex">
          {dashboardLinks.map(({ label, href }) => (
            <li key={href}>
              <Link
                href={href}
                aria-current={pathname.startsWith(href) ? "page" : undefined}
                className={cn(
                  barLink,
                  "text-porcelain/70 hover:text-porcelain aria-[current=page]:bg-porcelain/10 aria-[current=page]:text-porcelain",
                )}
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="ml-auto flex items-center gap-1">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className={cn(barLink, "hidden text-porcelain/80 hover:text-porcelain md:inline-flex")}
          >
            View site
            <ArrowUpRight className="size-4" />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
          <button
            type="button"
            onClick={signOut}
            disabled={signingOut}
            className={cn(
              barLink,
              "hidden border border-porcelain/25 text-porcelain hover:bg-porcelain/10 disabled:opacity-60 md:inline-flex",
            )}
          >
            <LogOut className="size-4" />
            {signingOut ? "Signing out…" : "Sign out"}
          </button>
          <button
            type="button"
            aria-label="Open menu"
            onClick={() => setOpen(true)}
            className="grid size-10 place-items-center rounded-full text-porcelain hover:bg-porcelain/10 outline-none focus-visible:ring-2 focus-visible:ring-brass md:hidden"
          >
            <Menu className="size-6 stroke-[1.5]" />
          </button>
        </div>
      </nav>
      <DashboardMenu open={open} setOpen={setOpen} onSignOut={signOut} signingOut={signingOut} />
    </header>
  );
}

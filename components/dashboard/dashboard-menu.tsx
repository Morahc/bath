"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, LogOut } from "lucide-react";

import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";

export const dashboardLinks = [
  { label: "Products", href: "/dashboard/products" },
  { label: "Categories", href: "/dashboard/categories" },
];

type Props = {
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
  onSignOut: () => void;
  signingOut: boolean;
};

// The phone version of the admin bar's links.
export function DashboardMenu({ open, setOpen, onSignOut, signingOut }: Props) {
  const pathname = usePathname();

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent className="gap-0 bg-porcelain">
        <SheetHeader className="px-5 pt-6">
          <SheetTitle className="text-[0.6875rem] font-medium uppercase tracking-[0.22em] text-brass-deep">
            Dashboard
          </SheetTitle>
          <SheetDescription className="sr-only">Dashboard pages and account options</SheetDescription>
        </SheetHeader>

        <ul className="divide-y divide-stone border-y border-stone px-5">
          {dashboardLinks.map(({ label, href }) => (
            <li key={href}>
              <Link
                href={href}
                onClick={() => setOpen(false)}
                aria-current={pathname.startsWith(href) ? "page" : undefined}
                className="flex items-center justify-between py-4 font-display text-3xl text-verde aria-[current=page]:text-brass-deep"
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>

        <SheetFooter className="gap-2 px-5 pb-6">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-11 items-center justify-center gap-2 rounded-full border border-verde/25 text-sm font-medium text-verde"
          >
            View site
            <ArrowUpRight className="size-4" />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
          <button
            type="button"
            onClick={onSignOut}
            disabled={signingOut}
            className="flex h-11 items-center justify-center gap-2 rounded-full bg-verde text-sm font-medium text-porcelain disabled:opacity-60"
          >
            <LogOut className="size-4" />
            {signingOut ? "Signing out…" : "Sign out"}
          </button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

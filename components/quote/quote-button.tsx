"use client";

import { ClipboardList } from "lucide-react";

import { useQuote } from "@/context/quote-context";

export default function QuoteButton() {
  const { items, setOpen } = useQuote();
  const count = items.length;

  return (
    <button
      type="button"
      onClick={() => setOpen(true)}
      aria-label={count ? `Open quote list, ${count} ${count === 1 ? "item" : "items"}` : "Open quote list"}
      className="relative inline-flex h-10 items-center gap-2 rounded-full px-3 text-sm text-verde transition-colors hover:bg-verde/6 outline-none focus-visible:ring-2 focus-visible:ring-brass"
    >
      <ClipboardList className="size-5 stroke-[1.5]" />
      <span className="hidden lg:inline">Quote list</span>
      {count > 0 && (
        <span
          key={count}
          className="animate-bump grid min-w-5 h-5 place-items-center rounded-full bg-verde px-1.5 text-[0.6875rem] font-semibold tabular-nums text-porcelain max-lg:absolute max-lg:-top-0.5 max-lg:right-0"
        >
          {count}
        </span>
      )}
    </button>
  );
}

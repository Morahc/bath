"use client";

import { ClipboardList } from "lucide-react";

import WhatsAppIcon from "@/components/whatsapp-icon";
import { useQuote } from "@/context/quote-context";
import { chatLink } from "@/lib/whatsapp";

export default function QuoteDock() {
  const { items, open, setOpen } = useQuote();
  const count = items.length;

  if (open) return null;

  return (
    <div className="fixed right-4 bottom-4 z-40 flex items-center gap-2 md:right-6 md:bottom-6">
      {count > 0 && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={`Review quote list, ${count} ${count === 1 ? "item" : "items"}`}
          className="animate-rise flex h-12 items-center gap-2.5 rounded-full bg-brass pr-2 pl-4 text-sm font-medium text-verde shadow-lg shadow-verde/25 transition-colors hover:bg-[#c29d5c] outline-none focus-visible:ring-2 focus-visible:ring-verde focus-visible:ring-offset-2"
        >
          <ClipboardList className="size-4 stroke-[1.5]" />
          <span className="hidden sm:inline">Review quote</span>
          <span
            key={count}
            className="animate-bump grid size-8 place-items-center rounded-full bg-verde text-xs font-semibold tabular-nums text-porcelain"
          >
            {count}
          </span>
        </button>
      )}
      <a
        href={chatLink}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with us on WhatsApp"
        className="group relative grid size-14 place-items-center rounded-full bg-whatsapp text-verde shadow-lg shadow-verde/25 transition-transform hover:scale-105 outline-none focus-visible:ring-2 focus-visible:ring-brass focus-visible:ring-offset-2"
      >
        <WhatsAppIcon className="size-7" />
        {count === 0 && (
          <span className="pointer-events-none absolute right-full mr-3 hidden rounded-full bg-verde px-3 py-1.5 text-xs whitespace-nowrap text-porcelain opacity-0 transition-opacity group-hover:opacity-100 md:block">
            Chat with us
          </span>
        )}
      </a>
    </div>
  );
}

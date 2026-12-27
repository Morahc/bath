import { ArrowUpRight } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import WhatsAppIcon from "@/components/whatsapp-icon";
import { formatAddress, site } from "@/lib/site";
import { cn } from "@/lib/utils";
import { greeting, whatsappLink } from "@/lib/whatsapp";

const directionsMessage = `${greeting}\n\nI'd like to visit the showroom. Could you send me your location?`;

// Styled after the location plan on an architectural drawing: a live map with
// a title block holding the address, hours and ways to get there.
export default function Showroom() {
  if (!site.address) return null;

  const address = formatAddress(site.address);
  const query = encodeURIComponent(address);

  return (
    <section id="showroom" aria-labelledby="showroom-title" className="relative bg-stone">
      <div className="h-80 md:h-152 lg:h-160">
        <iframe
          title={`Map showing ${address}`}
          src={`https://www.google.com/maps?q=${query}&z=15&output=embed`}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="size-full border-0 transition-[filter] duration-500 [filter:saturate(0.3)_contrast(1.05)] hover:[filter:none]"
        />
      </div>

      <div className="md:pointer-events-none md:absolute md:inset-x-0 md:bottom-0">
        <div className="mx-auto w-full max-w-7xl md:px-8 md:pb-8">
          <div className="bg-porcelain md:pointer-events-auto md:w-100 md:shadow-2xl md:shadow-verde/25 md:ring-1 md:ring-verde/15">
            <div className="flex items-center justify-between border-b border-stone px-4 py-3 md:px-6">
              <p className="text-[0.6875rem] font-medium uppercase tracking-[0.22em] text-brass-deep">
                Location plan
              </p>
              <span aria-hidden="true" className="flex items-center gap-1.5 text-[0.6875rem] font-medium text-verde">
                <svg viewBox="0 0 12 16" className="h-4 w-3">
                  <path
                    d="M6 1 11 15 6 11 1 15Z"
                    fill="none"
                    stroke="currentColor"
                    strokeLinejoin="round"
                  />
                  <path d="M6 1v10l-5 4Z" fill="currentColor" />
                </svg>
                N
              </span>
            </div>

            <div className="space-y-3 border-b border-stone px-4 py-6 md:px-6">
              <h2 id="showroom-title" className="font-display text-4xl leading-none text-verde">
                Visit the showroom
              </h2>
              <address className="leading-relaxed text-ink not-italic">
                {site.address.street}
                <br />
                {site.address.city}, {site.address.state}
              </address>
            </div>

            <dl className="grid grid-cols-[4.5rem_1fr] gap-x-4 border-b border-stone px-4 py-4 text-sm md:px-6">
              <dt className="pt-0.5 text-[0.6875rem] font-medium uppercase tracking-[0.2em] text-brass-deep">
                Open
              </dt>
              <dd>
                <ul className="space-y-1">
                  {site.hours.map(({ days, time }) => (
                    <li key={days} className="flex gap-3 tabular-nums">
                      <span className="w-20 text-ink-soft">{days}</span>
                      {time}
                    </li>
                  ))}
                </ul>
              </dd>
            </dl>

            <div className="flex flex-col gap-2 px-4 pt-5 pb-8 md:px-6 md:pb-6">
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${query}`}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(buttonVariants({ size: "xl" }))}
              >
                Get directions
                <ArrowUpRight />
              </a>
              <a
                href={whatsappLink(directionsMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(buttonVariants({ variant: "whatsapp", size: "xl" }))}
              >
                <WhatsAppIcon />
                Ask for directions on WhatsApp
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

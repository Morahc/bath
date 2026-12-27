import { buttonVariants } from "@/components/ui/button";
import WhatsAppIcon from "@/components/whatsapp-icon";
import { formatAddress, phoneHref, site } from "@/lib/site";
import { cn } from "@/lib/utils";
import { chatLink } from "@/lib/whatsapp";

const valueLink =
  "rounded-sm text-ink underline-offset-4 hover:text-verde hover:underline outline-none focus-visible:ring-2 focus-visible:ring-brass";

export default function Contact() {
  const address = site.address && formatAddress(site.address);

  const rows = [
    {
      label: "WhatsApp",
      value: (
        <a href={chatLink} target="_blank" rel="noopener noreferrer" className={valueLink}>
          {site.phone}
        </a>
      ),
    },
    {
      label: "Call",
      value: (
        <a href={phoneHref} className={valueLink}>
          {site.phone}
        </a>
      ),
    },
    site.email && {
      label: "Email",
      value: (
        <a href={`mailto:${site.email}`} className={valueLink}>
          {site.email}
        </a>
      ),
    },
    address && {
      label: "Showroom",
      value: (
        <>
          {address}
          <a href="#showroom" className={cn(valueLink, "mt-1 block w-fit text-sm text-verde underline")}>
            See it on the map
          </a>
        </>
      ),
    },
    {
      label: "Hours",
      value: (
        <ul className="space-y-1">
          {site.hours.map(({ days, time }) => (
            <li key={days} className="flex gap-3">
              <span className="w-24 text-ink-soft">{days}</span>
              {time}
            </li>
          ))}
        </ul>
      ),
    },
  ].filter(Boolean) as { label: string; value: React.ReactNode }[];

  return (
    <section id="contact" className="bg-porcelain py-16 md:py-28">
      <div className="mx-auto grid w-full max-w-7xl gap-10 px-4 md:px-8 lg:grid-cols-2 lg:gap-20">
        <div className="space-y-6">
          <h2 className="font-display text-4xl leading-none text-verde md:text-6xl">Talk to us</h2>
          <p className="max-w-md leading-relaxed text-ink-soft">
            WhatsApp is the quickest way to reach us. Send a product name, a photo of something you
            like, or your full list.
          </p>
          <a
            href={chatLink}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(buttonVariants({ variant: "whatsapp", size: "xl" }), "w-full sm:w-auto")}
          >
            <WhatsAppIcon />
            Chat on WhatsApp
          </a>
        </div>

        <dl className="divide-y divide-stone border-y border-stone">
          {rows.map(({ label, value }) => (
            <div key={label} className="grid gap-1 py-5 sm:grid-cols-[8rem_1fr] sm:gap-4">
              <dt className="pt-0.5 text-[0.6875rem] font-medium uppercase tracking-[0.2em] text-brass-deep">
                {label}
              </dt>
              <dd className="text-[0.9375rem] tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

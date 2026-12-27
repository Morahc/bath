import Image from "next/image";
import Link from "next/link";

import { formatAddress, phoneHref, site } from "@/lib/site";
import { chatLink } from "@/lib/whatsapp";

const linkClass =
  "rounded-sm text-porcelain/75 transition-colors hover:text-porcelain outline-none focus-visible:ring-2 focus-visible:ring-brass";

export default function Footer() {
  return (
    <footer className="bg-verde text-porcelain">
      <div className="mx-auto grid w-full max-w-7xl gap-12 px-4 pt-16 pb-28 md:grid-cols-[1.4fr_1fr_1fr] md:px-8 md:pb-16">
        <div className="space-y-5">
          <Image
            src="/images/logo.png"
            alt={site.name}
            width={110}
            height={61}
            className="h-14 w-auto invert"
          />
          <p className="max-w-xs text-sm leading-relaxed text-porcelain/75">
            Sanitary wares and bathroom fittings for homes, hotels and estates. Ask about anything
            on WhatsApp.
          </p>
        </div>

        <nav aria-label="Footer" className="space-y-4">
          <h2 className="text-[0.6875rem] font-medium uppercase tracking-[0.22em] text-brass">
            Browse
          </h2>
          <ul className="space-y-2.5 text-sm">
            <li>
              <Link href="/products" className={linkClass}>
                Catalogue
              </Link>
            </li>
            <li>
              <Link href="/#categories" className={linkClass}>
                Categories
              </Link>
            </li>
            <li>
              <Link href="/#quote" className={linkClass}>
                Request a quote
              </Link>
            </li>
          </ul>
        </nav>

        <div className="space-y-4">
          <h2 className="text-[0.6875rem] font-medium uppercase tracking-[0.22em] text-brass">
            Contact
          </h2>
          <ul className="space-y-2.5 text-sm">
            <li>
              <a href={chatLink} target="_blank" rel="noopener noreferrer" className={linkClass}>
                WhatsApp {site.phone}
              </a>
            </li>
            <li>
              <a href={phoneHref} className={linkClass}>
                Call {site.phone}
              </a>
            </li>
            {site.email && (
              <li>
                <a href={`mailto:${site.email}`} className={linkClass}>
                  {site.email}
                </a>
              </li>
            )}
            {site.address && <li className="text-porcelain/75">{formatAddress(site.address)}</li>}
          </ul>
        </div>
      </div>
      <div className="border-t border-porcelain/10">
        <p className="mx-auto w-full max-w-7xl px-4 py-6 text-xs text-porcelain/55 md:px-8">
          © {new Date().getFullYear()} {site.legalName}
        </p>
      </div>
    </footer>
  );
}

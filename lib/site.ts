// Business details shown across the public site. Edit them here, not in components.

export const site = {
  name: "Classic Luxury Bathrooms",
  legalName: "Classic Luxury Bathrooms Ltd.",
  url: process.env.NEXT_PUBLIC_BASE_URL ?? "https://classicluxurybathrooms.com",

  // International format, digits only — used to build wa.me links.
  whatsapp: "2348174467822",
  phone: "+234 817 446 7822",

  // Left empty until confirmed: the site hides anything that is null.
  email: null as string | null,

  // PLACEHOLDER — replace with the real showroom address. It drives the map,
  // directions link, footer and search-engine data.
  address: { street: "Okpara Avenue", city: "Enugu", state: "Enugu State" } as {
    street: string;
    city: string;
    state: string;
  } | null,

  hours: [
    { days: "Mon – Fri", time: "9am – 5pm", schema: "Mo-Fr 09:00-17:00" },
    { days: "Saturday", time: "10am – 4pm", schema: "Sa 10:00-16:00" },
  ],
};

// How many products the home page features. The product actions enforce it.
export const MAX_FEATURED = 6;

export const phoneHref = `tel:${site.phone.replace(/\s/g, "")}`;

export function imageUrl(path: string) {
  return process.env.NEXT_PUBLIC_SUPABASE_IMAGE_URL + path;
}

export function formatAddress(address: NonNullable<typeof site.address>) {
  return `${address.street}, ${address.city}, ${address.state}`;
}

export const navLinks = [
  { href: "/products", label: "Catalogue" },
  { href: "/#categories", label: "Categories" },
  { href: "/#contact", label: "Contact" },
];

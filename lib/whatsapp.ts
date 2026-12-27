import { formatter } from "@/lib/utils";
import { productUrl, site } from "@/lib/site";

export type QuoteItem = {
  id: string;
  // Optional: quote lists saved before slugs existed don't have one.
  slug?: string | null;
  name: string;
  price: number;
  image: string;
  category: string;
  quantity: number;
};

export type QuoteDetails = {
  name: string;
  location: string;
  note: string;
};

export function whatsappLink(text?: string) {
  const base = `https://wa.me/${site.whatsapp}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}

export const greeting = `Hello ${site.name},`;

// General chat: prefill the greeting and let the customer finish the sentence.
export const chatLink = whatsappLink(`${greeting} `);

export function productMessage(product: { id: string; slug: string | null; name: string; price: number }) {
  return [
    greeting,
    "",
    `I'm interested in the *${product.name}* (listed at ${formatter.format(product.price)}).`,
    "Is it available, and what would delivery cost?",
    "",
    productUrl(product),
  ].join("\n");
}

export function quoteMessage(items: QuoteItem[], details: QuoteDetails) {
  const lines = [greeting, "", "I'd like a quote for:", ""];

  items.forEach((item, index) => {
    if (index > 0) lines.push("");
    lines.push(
      `${index + 1}. *${item.name}* × ${item.quantity} — ${formatter.format(item.price)} each`,
      productUrl(item),
    );
  });

  const extra = [
    details.name.trim() && `Name: ${details.name.trim()}`,
    details.location.trim() && `Deliver to: ${details.location.trim()}`,
    details.note.trim() && `Note: ${details.note.trim()}`,
  ].filter(Boolean);

  if (extra.length) lines.push("", ...(extra as string[]));

  lines.push("", "Please confirm prices, availability and delivery. Thank you.");
  return lines.join("\n");
}

export function enquiryMessage({ name, location, needs }: Omit<QuoteDetails, "note"> & { needs: string }) {
  const lines = [greeting, "", "I'd like a quote for:", needs.trim()];

  const extra = [
    name.trim() && `Name: ${name.trim()}`,
    location.trim() && `Deliver to: ${location.trim()}`,
  ].filter(Boolean);

  if (extra.length) lines.push("", ...(extra as string[]));
  return lines.join("\n");
}

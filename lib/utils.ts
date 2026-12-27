import { clsx, type ClassValue } from "clsx"
import { ReadonlyURLSearchParams } from "next/navigation";
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const formatter = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
  maximumFractionDigits: 0
});

export const slugify = (str: string) => {
  return str.toLowerCase().split(" ").join('-')
}

// Product URL slugs, e.g. "Rimless Wall-Hung WC" → "rimless-wall-hung-wc". The
// same rule is in supabase/migrations/20261227120000_product_slugs.sql, so keep
// the two in step.
export const toSlug = (str: string) =>
  str.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "product"

export const createQueryString = (searchParams: ReadonlyURLSearchParams, name: string, value: string | number) => {
  const params = new URLSearchParams(searchParams.toString());

  if (value === "") {
    params.delete(name);
  } else {
    params.set(name, String(value));
  }

  return params.toString();
};
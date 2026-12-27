import { MetadataRoute } from "next";

import { getProductIds } from "@/actions/products";
import { productUrl, site } from "@/lib/site";

const baseUrl = site.url;

// Rebuilt at most once an hour, and straight away after product changes.
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await getProductIds();

  return [
    {
      url: baseUrl,
      changeFrequency: "weekly",
      priority: 1.0
    },
    {
      url: baseUrl + '/products',
      changeFrequency: "weekly",
      priority: 0.8
    },
    ...products.map((product) => ({
      url: productUrl(product),
      lastModified: product.updated_at,
      changeFrequency: "monthly" as const,
      priority: 0.6
    })),
  ]
}

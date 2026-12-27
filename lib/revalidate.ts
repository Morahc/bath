import { revalidatePath } from "next/cache";

// Public pages are cached (see `revalidate` in the home and product pages). After
// a product or category changes, rebuild everything that could show it: the home
// page, product pages and their "More in…" lists, category counts, and the
// sitemap. The site is small, so refreshing it all is cheap and can't miss a page.
export function refreshPublicPages() {
  revalidatePath("/", "layout");
  // A route rather than a page, so the layout refresh may not reach it.
  revalidatePath("/sitemap.xml");
}

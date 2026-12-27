# SEO and AI search plan

Ways to make Classic Luxury Bathrooms easier to find on Google and in AI assistants (ChatGPT, Perplexity, Gemini, Google AI Overviews). Written 27 December 2026, after the site redesign on the `feat/site-redesign` branch.

Items are grouped by type and roughly ordered by impact within each group. Tick them off as you go.

## Already in place

- `sitemap.xml` lists the home page, the catalogue and every product (`app/sitemap.ts`).
- Every product has its own page (`/products/[id]`) with its photo as the link-preview image and structured data describing the product and its naira price.
- The home page has structured data describing the business: name, phone, opening hours and address (`app/(landing)/page.tsx`).
- Category filters get their own page titles, such as "Toilets | Classic Luxury Bathrooms".
- `robots.txt` allows all crawlers except on `/dashboard`, so AI crawlers (GPTBot, ClaudeBot, PerplexityBot) can read the site. Keep it that way.

Business details (name, phone, address, hours) all live in `lib/site.ts`. The structured data, footer, contact section and map read from there.

## 1. Code fixes (quick)

- [x] **Point `robots.txt` at the sitemap.** `app/robots.ts` uses `NEXT_PUBLIC_BASE_URL` as the sitemap URL. When that variable is unset the sitemap line disappears, and when it is set it points at the home page instead of `/sitemap.xml`. Use `` `${site.url}/sitemap.xml` `` from `lib/site.ts`.
- [x] **Keep placeholder products out of search.** The 49 placeholders from `scripts/placeholders.mjs` share one description and "Photo coming soon" images, which Google treats as thin, duplicate content. Until they're replaced, mark their pages `noindex` and leave them out of the sitemap. Placeholder images are stored under `placeholder/`, which is how to detect them. Running `node --env-file=.env scripts/placeholders.mjs --remove` clears any that never got a real photo.
- [x] **Put the location in page titles and descriptions.** The home title is just "Classic Luxury Bathrooms". Something like "Bathroom Fittings & Sanitary Wares in Enugu | Classic Luxury Bathrooms" matches real searches. The metadata is in `app/(landing)/layout.tsx`.
- [x] **Move the canonical URL to the home page only.** `app/(landing)/layout.tsx` sets the home page as the canonical URL for every page under it. A new page that doesn't override it (an About page, say) would tell Google it's a copy of the home page.
- [x] **Add breadcrumb structured data to product pages.** The visible breadcrumb (Catalogue › Category › Product) can also be described as `BreadcrumbList` data, so Google shows that path under the result instead of a raw URL.
- [x] **Replace the link-preview image.** `public/og-image.png` is only 455 × 261 pixels, but the metadata in `app/(landing)/layout.tsx` says 1200 × 630. Previews of the home page on WhatsApp, Facebook and X will look blurry. Make a real 1200 × 630 image.
- [ ] **Replace the placeholder showroom address** in `lib/site.ts` (currently Okpara Avenue, Enugu). Search engines read it from the structured data.

## 2. Outside the code (highest impact)

- [ ] **Set up a Google Business Profile.** This matters more than anything on the site for searches like "sanitary wares Enugu" or "bathroom shop near me". Verify the exact showroom pin, choose a category such as "Bathroom supply store", and add photos, opening hours, the website and the WhatsApp number.
- [ ] **Collect Google reviews.** After each delivery, send a WhatsApp follow-up with the review link. Reviews drive local ranking, and AI assistants quote them when recommending shops.
- [ ] **Verify the domain in Google Search Console and submit `sitemap.xml`.** It shows which pages are indexed, what people searched to find you, and any errors.
- [ ] **Do the same in Bing Webmaster Tools.** ChatGPT's search draws heavily on Bing's index, so this matters for AI visibility as well as for Bing.
- [ ] **Keep business details identical everywhere.** Use the same name, address and phone on the website, Google Business Profile, Instagram, Facebook and local business directories. Search engines and AI cross-check them, and mismatches reduce trust.

## 3. Content

- [ ] **Write real product descriptions.** Current descriptions like "Sweethome" or "Modern Jacuzzi" give search engines nothing to work with. Cover material, size, finish, colour and what each item suits. Visible naira prices already help with "price in Nigeria" searches.
- [ ] **Give categories proper pages.** Move from `/products?category=toilets` to URLs like `/categories/toilets`, each with a short intro, e.g. "Wall-hung and close-coupled WCs, delivered across Enugu".
- [ ] **Add an About or FAQ page with plain facts.** Location, delivery areas, installation, warranty, payment options and brands stocked. AI assistants answer questions like "where can I buy a jacuzzi in Enugu" from clear, factual text like this.
- [ ] **Publish a few useful guides.** For example: what it costs to fit a bathroom in Nigeria, wall-hung vs floor-standing WCs, or choosing a water heater when power is unreliable. Pages that answer real questions get found and quoted.

## 4. Technical (medium effort)

- [x] **Readable product URLs.** (Done once the migration in `supabase/migrations/20261227120000_product_slugs.sql` has been run.) `/products/rimless-wall-hung-wc` instead of `/products/3b4f734d-…`. Better for ranking, and links look more trustworthy when shared. Needs a slug column on the products table, plus redirects from the old URLs.
- [ ] **Faster pages through caching.** Every public page is currently built fresh on each request, because the Supabase client reads cookies. Reading public data with a cookie-free client would let pages be cached and served much faster, and speed is a ranking factor.
- [ ] **More detail in the business structured data.** Add social profile links (`sameAs`), the logo, map coordinates (`geo`) and the area served.

## 5. AI search notes

- AI visibility mostly comes from the same signals as search: a strong Google Business Profile, reviews, mentions on other sites, and clear factual pages.
- Don't block AI crawlers in `robots.txt`.
- An `llms.txt` file (a plain-text summary of the site for AI tools) is cheap to add, but its impact is unproven. Treat it as optional.

## Checking progress

- **Google Search Console:** indexing status, search queries and errors.
- **Rich Results Test** (search.google.com/test/rich-results): confirms Google can read the structured data on the home and product pages.
- **Bing Webmaster Tools:** the same checks for Bing.
- **Ask AI assistants directly,** e.g. "where can I buy bathroom fittings in Enugu?", every month or two and note whether the business appears.

import { Metadata } from "next";
import { redirect } from "next/navigation";

import { getCategories } from "@/actions/category";
import { getProducts } from "@/actions/products";
import CategoryFilter from "@/components/category-filter";
import ContactUs from "@/components/catalog/contact-us";
import PagePagination from "@/components/dashboard/pagination";
import ProductList from "@/components/product-list";
import { inCity, site } from "@/lib/site";

type Props = {
  searchParams: Promise<{ page?: string; category?: string }>;
};

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { category } = await searchParams;
  const label = category && (await getCategories()).find((c) => c.value === category)?.label;

  return {
    title: label ? `${label}${inCity}` : `Bathroom Products${inCity}`,
    description: label
      ? `Browse ${label.toLowerCase()}${inCity}, with prices in naira. Ask about any piece on WhatsApp.`
      : `Luxury bathroom fittings and sanitary wares${inCity}, with prices in naira. Ask about any piece on WhatsApp.`,
    alternates: {
      canonical: `${site.url}/products${label ? `?category=${category}` : ""}`,
    },
  };
}

export default async function ProductPage({ searchParams }: Props) {
  const search = await searchParams;
  const page = Number(search.page) || 1;
  const category = search.category;

  const [{ data, pagination }, categories] = await Promise.all([
    getProducts({ page, pageSize: 15, category }),
    getCategories(),
  ]);

  if (pagination.isOutOfBounds) {
    const params = new URLSearchParams({ page: String(pagination.page) });
    if (category) params.set("category", category);
    redirect(`/products?${params}`);
  }

  const active = categories.find((c) => c.value === category);

  return (
    <div className="grow bg-porcelain">
      <header className="border-b border-stone">
        <div className="mx-auto grid w-full max-w-7xl items-end gap-5 px-4 pt-10 pb-8 md:grid-cols-[1fr_auto] md:gap-12 md:px-8 md:pt-16 md:pb-12">
          <div className="space-y-4">
            <p className="text-[0.6875rem] font-medium uppercase tracking-[0.24em] text-brass-deep md:text-xs">
              The catalogue
            </p>
            <h1 className="font-display text-5xl leading-[0.95] text-verde md:text-7xl">
              {active?.label ?? "All products"}
            </h1>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-ink-soft md:text-base">
            Add pieces to your quote list and send it on WhatsApp, or ask about any single piece.
          </p>
        </div>
      </header>

      <div className="mx-auto w-full max-w-7xl space-y-8 px-4 py-8 md:space-y-12 md:px-8 md:py-12">
        <CategoryFilter categories={categories} selected={category} />
        <ProductList data={data} />
        <PagePagination currentPage={pagination.page} totalPages={pagination.totalPages} baseUrl="" />
        <ContactUs />
      </div>
    </div>
  );
}

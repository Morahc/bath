import { getCategories } from "@/actions/category";
import { getProducts } from "@/actions/products";
import PageHeader from "@/components/dashboard/page-header";
import PagePagination from "@/components/dashboard/pagination";
import ProductButtons from "@/components/dashboard/product-buttons";
import ProductDialogs from "@/components/dashboard/product-dialogs";
import { ProductTable } from "@/components/dashboard/product-table";
import ProductProvider from "@/context/product-context";
import { MAX_FEATURED } from "@/lib/site";

export default async function Dashboard({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; q?: string }>;
}) {
  const params = await searchParams;
  const page = Number(params.page) || 1;
  const query = params.q?.trim() ?? "";

  const [{ data: products, pagination }, featured, categories, everything] = await Promise.all([
    getProducts({ page, pageSize: 15, search: query }),
    // Only the counts are needed, for the summary.
    getProducts({ featured: true, pageSize: 1 }),
    getCategories(),
    // While searching, the results' total isn't the catalogue's total.
    query ? getProducts({ pageSize: 1 }) : null,
  ]);

  const total = (everything ?? { pagination }).pagination.total;
  const summary = `${total} ${total === 1 ? "product" : "products"} · ${featured.pagination.total} of ${MAX_FEATURED} featured slots used`;

  return (
    <ProductProvider categories={categories}>
      <div className="mx-auto max-w-7xl px-4 py-6 md:px-6 md:py-10">
        <div className="space-y-6">
          <PageHeader title="Products" summary={summary} action={<ProductButtons />} />
          <ProductTable data={products} query={query} matches={pagination.total} catalogueEmpty={total === 0} />
          <PagePagination
            currentPage={pagination.page}
            totalPages={pagination.totalPages}
            baseUrl="products"
          />
        </div>
        <ProductDialogs />
      </div>
    </ProductProvider>
  );
}

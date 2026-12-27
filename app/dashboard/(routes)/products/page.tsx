import { getCategories } from "@/actions/category";
import { getProducts } from "@/actions/products";
import PagePagination from "@/components/dashboard/pagination";
import ProductButtons from "@/components/dashboard/product-buttons";
import ProductDialogs from "@/components/dashboard/product-dialogs";
import { ProductTable } from "@/components/dashboard/product-table";
import ProductProvider from "@/context/product-context";

export default async function Dashboard({
  searchParams,
}: {
  searchParams: Promise<{ page: number | undefined }>;
}) {
  const page = (await searchParams).page || 1;

  const [{ data: products, pagination }, categories] = await Promise.all([
    getProducts({ page, pageSize: 15 }),
    getCategories(),
  ]);

  return (
    <ProductProvider categories={categories}>
      <div className="mx-auto max-w-7xl p-2 md:p-4">
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl md:text-3xl font-medium tracking-wide">Manage products</h2>

            <ProductButtons />
          </div>

          <ProductTable data={products} />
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

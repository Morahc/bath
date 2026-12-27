import { getCategories, getProductCounts } from "@/actions/category";
import CategoryButtons from "@/components/categories/category-buttons";
import CategoryDialogs from "@/components/categories/category-dialogs";
import CategoryItem from "@/components/categories/category-item";
import PageHeader from "@/components/dashboard/page-header";
import CategoryProvider from "@/context/category-context";

export default async function CategoriesPage() {
  const [categories, counts] = await Promise.all([getCategories(), getProductCounts()]);

  const summary = `${categories.length} ${categories.length === 1 ? "category" : "categories"}`;

  return (
    <CategoryProvider>
      <div className="mx-auto max-w-7xl px-4 py-6 md:px-6 md:py-10">
        <div className="space-y-6">
          <PageHeader title="Categories" summary={summary} action={<CategoryButtons />} />

          {categories.length === 0 ? (
            <div className="rounded-sm border border-dashed border-stone bg-white px-6 py-16 text-center">
              <p className="font-display text-3xl text-verde">No categories yet</p>
              <p className="mt-2 text-sm text-ink-soft">
                Categories group products on the website. Use Add category to create the first one.
              </p>
            </div>
          ) : (
            <ul className="grid grid-cols-2 gap-4 md:gap-6 lg:grid-cols-4">
              {categories.map((category) => (
                <li key={category.id}>
                  <CategoryItem category={category} count={counts[category.id] ?? 0} />
                </li>
              ))}
            </ul>
          )}
        </div>
        <CategoryDialogs />
      </div>
    </CategoryProvider>
  );
}

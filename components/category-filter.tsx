import Link from "next/link";

import { cn } from "@/lib/utils";

type Props = {
  categories: { value: string; label: string }[];
  selected?: string;
};

// Category links deliberately drop ?page so switching category starts at page 1.
export default function CategoryFilter({ categories, selected }: Props) {
  const chip =
    "inline-flex h-10 shrink-0 items-center rounded-full border px-5 text-sm whitespace-nowrap transition-colors outline-none focus-visible:ring-2 focus-visible:ring-brass";
  const idle = "border-verde/20 bg-white text-ink hover:border-verde/50";
  const active = "border-verde bg-verde text-porcelain";

  return (
    <nav aria-label="Filter by category" className="-mx-4 md:mx-0">
      <ul className="flex gap-2 overflow-x-auto px-4 pb-1 md:flex-wrap md:px-0">
        <li>
          <Link
            href="/products"
            aria-current={!selected ? "page" : undefined}
            className={cn(chip, !selected ? active : idle)}
          >
            All
          </Link>
        </li>
        {categories.map((category) => (
          <li key={category.value}>
            <Link
              href={`/products?category=${category.value}`}
              aria-current={selected === category.value ? "page" : undefined}
              className={cn(chip, selected === category.value ? active : idle)}
            >
              {category.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

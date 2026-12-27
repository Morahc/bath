"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useState } from "react";

import { imageUrl } from "@/lib/site";
import { cn } from "@/lib/utils";
import { CategoryWithCount } from "@/types";

type Props = {
  categories: CategoryWithCount[];
};

// A type-led index rather than a photo grid, so it stays compact however many
// categories there are. On large screens, hovering a name previews its photo.
export default function Categories({ categories }: Props) {
  // Start on the largest category: it is the most likely to have a real photo.
  const [active, setActive] = useState(
    () => categories.reduce((a, b) => (b.count > a.count ? b : a), categories[0])?.value,
  );

  if (categories.length === 0) return null;

  return (
    <section
      id="categories"
      aria-labelledby="categories-title"
      className="border-b border-stone bg-porcelain py-14 md:py-20"
    >
      <div className="mx-auto grid w-full max-w-7xl gap-10 px-4 md:px-8 lg:grid-cols-[minmax(0,1fr)_15rem] lg:items-center lg:gap-16">
        <div>
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <h2
              id="categories-title"
              className="text-[0.6875rem] font-medium uppercase tracking-[0.24em] text-brass-deep md:text-xs"
            >
              Browse by category
            </h2>
            <Link
              href="/products"
              className="inline-flex items-center gap-2 rounded-sm text-sm font-medium text-verde underline-offset-4 hover:underline outline-none focus-visible:ring-2 focus-visible:ring-brass"
            >
              See the full catalogue
              <ArrowRight className="size-4" />
            </Link>
          </div>

          <ul className="group/index mt-6 flex flex-wrap items-baseline gap-x-6 gap-y-1 md:mt-8 md:gap-x-10">
            {categories.map((category) => (
              <li key={category.id}>
                <Link
                  href={`/products?category=${category.value}`}
                  onMouseEnter={() => setActive(category.value)}
                  onFocus={() => setActive(category.value)}
                  className="rounded-sm font-display text-[1.75rem] leading-tight text-verde transition-opacity duration-300 outline-none focus-visible:ring-2 focus-visible:ring-brass md:text-[2.5rem] lg:group-hover/index:opacity-35 lg:hover:opacity-100! lg:focus-visible:opacity-100!"
                >
                  {category.label}
                  <sup className="ml-1 font-sans text-[0.6875rem] font-medium tabular-nums text-brass-deep md:text-xs">
                    {category.count}
                    <span className="sr-only"> {category.count === 1 ? "product" : "products"}</span>
                  </sup>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div aria-hidden="true" className="relative hidden aspect-square overflow-hidden rounded-sm bg-white ring-1 ring-stone lg:block">
          {categories.map((category) => (
            <Image
              key={category.id}
              src={imageUrl(category.image)}
              alt=""
              fill
              sizes="240px"
              className={cn(
                "object-cover transition-opacity duration-500",
                category.value === active ? "opacity-100" : "opacity-0",
              )}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

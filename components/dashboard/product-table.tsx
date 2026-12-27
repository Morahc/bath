"use client";

import Image from "next/image";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ArrowUpRight, Ellipsis, Loader2, Search, SquarePen, Star, Trash } from "lucide-react";
import { useEffect, useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useProduct } from "@/context/product-context";
import { imageUrl, productPath } from "@/lib/site";
import { formatter } from "@/lib/utils";
import { Product } from "@/types";

interface DataTableProps {
  data: Product[];
  // The search term from the address (?q=). Matching happens on the server,
  // across the whole catalogue, not just this page.
  query: string;
  // How many products match the search, across every page.
  matches: number;
  catalogueEmpty: boolean;
}

const headClass = "h-11 text-[0.6875rem] font-medium uppercase tracking-[0.16em] text-ink-soft";

export function ProductTable({ data, query, matches, catalogueEmpty }: DataTableProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [value, setValue] = useState(query);
  const [isSearching, startSearch] = useTransition();

  // Shortly after typing stops, put the term in the address; the server then
  // returns matching products from every page, starting at page 1.
  useEffect(() => {
    if (value.trim() === query) return;

    const timer = setTimeout(() => {
      const params = new URLSearchParams(searchParams.toString());
      if (value.trim()) params.set("q", value.trim());
      else params.delete("q");
      params.delete("page");

      const search = params.toString();
      startSearch(() => router.replace(search ? `${pathname}?${search}` : pathname, { scroll: false }));
    }, 300);

    return () => clearTimeout(timer);
  }, [value, query, searchParams, pathname, router]);

  if (catalogueEmpty) {
    return (
      <div className="rounded-sm border border-dashed border-stone bg-white px-6 py-16 text-center">
        <p className="font-display text-3xl text-verde">No products yet</p>
        <p className="mt-2 text-sm text-ink-soft">
          Products you add here appear on the website. Use Add product to create the first one.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <div className="relative w-full md:w-80">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            type="search"
            aria-label="Search all products"
            placeholder="Search all products"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            className="h-10 bg-white pr-9 pl-9 md:text-sm"
          />
          {isSearching && (
            <Loader2
              aria-hidden="true"
              className="absolute top-1/2 right-3 size-4 -translate-y-1/2 animate-spin text-muted-foreground"
            />
          )}
        </div>
        {query && (
          <p aria-live="polite" className="text-sm tabular-nums text-ink-soft">
            {matches} {matches === 1 ? "match" : "matches"} for “{query}”
          </p>
        )}
      </div>

      <div className="overflow-hidden rounded-sm border border-stone bg-white">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className={headClass}>Product</TableHead>
              <TableHead className={`${headClass} hidden md:table-cell`}>Category</TableHead>
              <TableHead className={`${headClass} hidden xl:table-cell`}>Description</TableHead>
              <TableHead className={headClass}>Featured</TableHead>
              <TableHead className={`${headClass} text-right`}>Price</TableHead>
              <TableHead className="w-12">
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((row) => (
              <TableRow key={row.id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <div className="relative size-11 shrink-0 overflow-hidden rounded-sm bg-muted ring-1 ring-stone">
                      <Image src={imageUrl(row.image)} alt="" fill sizes="44px" className="object-cover" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium text-ink">{row.name}</p>
                      <p className="text-xs text-ink-soft md:hidden">{row.category.label}</p>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="hidden text-ink-soft md:table-cell">{row.category.label}</TableCell>
                <TableCell className="hidden max-w-xs xl:table-cell">
                  <p className="truncate text-ink-soft">{row.description}</p>
                </TableCell>
                <TableCell>
                  {row.featured ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-brass/15 px-2.5 py-0.5 text-xs font-medium text-verde">
                      <Star aria-hidden="true" className="size-3 fill-brass-deep text-brass-deep" />
                      Featured
                    </span>
                  ) : (
                    <>
                      <span aria-hidden="true" className="text-muted-foreground">
                        —
                      </span>
                      <span className="sr-only">Not featured</span>
                    </>
                  )}
                </TableCell>
                <TableCell className="text-right font-medium tabular-nums">
                  {formatter.format(row.price)}
                </TableCell>
                <TableCell>
                  <ProductAction product={row} />
                </TableCell>
              </TableRow>
            ))}
            {data.length === 0 && (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={6} className="py-10 text-center text-ink-soft">
                  No products match “{query}”.{" "}
                  <button
                    type="button"
                    onClick={() => setValue("")}
                    className="rounded-sm font-medium text-verde underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-brass"
                  >
                    Clear search
                  </button>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

type ProductActionProps = {
  product: Product;
};

function ProductAction({ product }: ProductActionProps) {
  const { setCurrentRow, setOpen } = useProduct();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon-sm" className="data-[state=open]:bg-muted">
          <Ellipsis className="size-4" />
          <span className="sr-only">Actions for {product.name}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44">
        <DropdownMenuItem
          onClick={() => {
            setCurrentRow(product);
            setOpen("update");
          }}
        >
          <SquarePen />
          Edit
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <a href={productPath(product)} target="_blank" rel="noopener noreferrer">
            <ArrowUpRight />
            View on site
          </a>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          variant="destructive"
          onClick={() => {
            setCurrentRow(product);
            setOpen("delete");
          }}
        >
          <Trash />
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

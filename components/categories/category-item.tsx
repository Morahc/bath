"use client";

import Image from "next/image";
import { ArrowUpRight, Ellipsis, SquarePen, Trash } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useCategory } from "@/context/category-context";
import { imageUrl } from "@/lib/site";
import { Category } from "@/types";

type Props = {
  category: Category;
  count: number;
};

export default function CategoryItem({ category, count }: Props) {
  return (
    <div className="overflow-hidden rounded-sm border border-stone bg-white">
      {/* Square, like the stored photo, so nothing is cropped. */}
      <div className="relative aspect-square bg-muted">
        <Image
          src={imageUrl(category.image)}
          alt=""
          fill
          sizes="(max-width: 1024px) 50vw, 300px"
          className="object-cover"
        />
      </div>
      <div className="flex items-center justify-between gap-2 py-3 pr-2 pl-4">
        <div className="min-w-0">
          <h2 className="truncate font-medium text-ink">{category.label}</h2>
          <p className="text-xs tabular-nums text-ink-soft">
            {count} {count === 1 ? "product" : "products"}
          </p>
        </div>
        <CategoryAction category={category} count={count} />
      </div>
    </div>
  );
}

type CategoryActionProps = {
  category: Category;
  count: number;
};

function CategoryAction({ category, count }: CategoryActionProps) {
  const { setCurrentRow, setOpen } = useCategory();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon-sm" className="shrink-0 data-[state=open]:bg-muted">
          <Ellipsis className="size-4" />
          <span className="sr-only">Actions for {category.label}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44">
        <DropdownMenuItem
          onClick={() => {
            setCurrentRow(category);
            setOpen("update");
          }}
        >
          <SquarePen />
          Edit
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <a href={`/products?category=${category.value}`} target="_blank" rel="noopener noreferrer">
            <ArrowUpRight />
            View on site
          </a>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        {/* The server refuses too; this explains why before anyone tries. */}
        <DropdownMenuItem
          variant="destructive"
          disabled={count > 0}
          onClick={() => {
            setCurrentRow(category);
            setOpen("delete");
          }}
        >
          <Trash />
          Delete
        </DropdownMenuItem>
        {count > 0 && (
          <p className="px-2 pb-1.5 text-xs text-muted-foreground">
            Move its {count} {count === 1 ? "product" : "products"} first
          </p>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

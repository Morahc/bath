"use client";

import { Plus } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { toQuoteItem, useQuote } from "@/context/quote-context";
import { cn } from "@/lib/utils";
import { Product } from "@/types";
import QuantityStepper from "./quantity-stepper";

type Props = {
  product: Product;
  size?: "default" | "xl";
  className?: string;
};

export default function AddToQuote({ product, size = "default", className }: Props) {
  const { items, add, setQuantity, setOpen } = useQuote();
  const item = items.find((i) => i.id === product.id);

  if (item) {
    return (
      <QuantityStepper
        value={item.quantity}
        onChange={(quantity) => setQuantity(product.id, quantity)}
        label={product.name}
        compact={size === "default"}
        className={cn(size === "xl" && "h-12 px-1", className)}
      />
    );
  }

  return (
    <Button
      type="button"
      variant="outline"
      size={size}
      className={cn(
        "rounded-full border-verde/25 bg-white text-verde hover:bg-verde hover:text-porcelain",
        size === "default" && "h-8 gap-1.5 px-3 text-xs sm:h-10 sm:gap-2 sm:px-4 sm:text-sm",
        className,
      )}
      onClick={() => {
        add(toQuoteItem(product));
        toast(`${product.name} added to your quote list`, {
          action: { label: "Review list", onClick: () => setOpen(true) },
        });
      }}
    >
      <Plus className={size === "default" ? "size-3.5 sm:size-4" : undefined} />
      Add to quote
    </Button>
  );
}

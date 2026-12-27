"use client";

import React, { useState } from "react";
import { Category, Product } from "@/types";
import useDialogState from "@/hooks/use-dialog-state";

type ProductDialogType = "update" | "create" | "delete";

interface ProductContextType {
  open: ProductDialogType | null;
  setOpen: (str: ProductDialogType | null) => void;
  currentRow: Product | undefined;
  setCurrentRow: React.Dispatch<React.SetStateAction<Product | undefined>>;
  categories: Category[];
}

const ProductContext = React.createContext<ProductContextType | null>(null);

interface Props {
  children: React.ReactNode;
  // Loaded with the page, so the product form opens without waiting for them.
  categories: Category[];
}

export default function ProductProvider({ children, categories }: Props) {
  const [open, setOpen] = useDialogState<ProductDialogType>(null);
  const [currentRow, setCurrentRow] = useState<Product | undefined>(undefined);
  return (
    <ProductContext value={{ open, setOpen, currentRow, setCurrentRow, categories }}>
      {children}
    </ProductContext>
  );
}

export const useProduct = () => {
  const productContext = React.useContext(ProductContext);

  if (!productContext) {
    throw new Error("useProduct has to be used within <ProductContext>");
  }

  return productContext;
};

"use client";

import { useProduct } from "@/context/product-context";
import { Confirm } from "./confirm";
import { ProductSheet } from "./product-sheet";
import { useTransition } from "react";
import { deleteProduct } from "@/actions/products";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export default function ProductDialogs() {
  const router = useRouter();

  const { open, setOpen, currentRow } = useProduct();
  const [isPending, startTransition] = useTransition();

  const handleDelete = (id: string) => {
    startTransition(async () => {
      try {
        await deleteProduct(id);

        toast.success("Product deleted");
        setOpen(null);
        router.refresh();
      } catch {
        toast.error("Failed to delete product");
      }
    });
  };

  return (
    <>
      {currentRow && (
        <>
          <Confirm
            title={`Delete “${currentRow.name}”?`}
            description="This removes the product and its photo from the website. This can't be undone."
            confirmLabel="Delete product"
            isLoading={isPending}
            open={open === "delete"}
            onOpenChange={() => setOpen("delete")}
            handleConfirm={() => handleDelete(currentRow.id)}
          />
          <ProductSheet
            open={open === "update"}
            setOpen={() => setOpen("update")}
            currentRow={currentRow}
          />
        </>
      )}
      <ProductSheet open={open === "create"} setOpen={() => setOpen("create")} />
    </>
  );
}

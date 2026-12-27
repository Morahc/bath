"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, useTransition } from "react";
import { Controller, useForm } from "react-hook-form";
import * as z from "zod";

import { createCategory, updateCategory } from "@/actions/category";
import ImageUpload from "@/components/dashboard/image-upload";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldSet,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Crop, DEFAULT_CROP, MAX_PHOTO_BYTES, PHOTO_TYPES, cropImage } from "@/lib/crop";
import { imageUrl } from "@/lib/site";
import { Category } from "@/types";
import { toast } from "sonner";

interface Props {
  open: boolean;
  setOpen: (open: boolean) => void;
  currentRow?: Category;
}

// Category photos only appear in the 240px preview beside the home page's
// category index (components/landing/categories.tsx), so smaller crops are fine.
const CATEGORY_PHOTO_SIZE = 240;

// Checks the original file; only the cropped, compressed version is uploaded.
const photoSchema = z
  .file("Add a photo")
  .max(MAX_PHOTO_BYTES, "Photos can be up to 15 MB")
  .mime([...PHOTO_TYPES], "Choose a JPG, PNG or WebP photo");

const createFormSchema = (hasInitialData: boolean) =>
  z.object({
    label: z.string().min(1, "This field is required"),
    image: hasInitialData ? photoSchema.optional() : photoSchema,
  });

export default function CategoryForm({ open, setOpen, currentRow }: Props) {
  const router = useRouter();

  const [isPending, startTransition] = useTransition();
  const [crop, setCrop] = useState<Crop>(DEFAULT_CROP);
  const formSchema = useMemo(() => createFormSchema(!!currentRow), [currentRow]);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: currentRow
      ? {
          label: currentRow.label,
          image: undefined,
        }
      : {
          label: "",
          image: undefined,
        },
  });

  function handleClose() {
    setOpen(false);
    form.reset();
    router.refresh();
  }

  // The photo is cropped to what the editor shows before it is uploaded.
  async function buildFormData(data: z.infer<typeof formSchema>) {
    const formData = new FormData();

    for (const [key, value] of Object.entries(data)) {
      if (value === undefined || value === null) continue;

      if (value instanceof File) {
        if (value.size === 0) continue;

        formData.append(key, await cropImage(value, crop));
      } else {
        formData.append(key, String(value));
      }
    }

    return formData;
  }

  function onSubmit(data: z.infer<typeof formSchema>) {
    startTransition(async () => {
      let formData: FormData;

      try {
        formData = await buildFormData(data);
      } catch {
        toast.error("This photo couldn't be processed. Choose a different JPG, PNG or WebP photo.");
        return;
      }

      if (currentRow) {
        try {
          await updateCategory(currentRow.id, formData);

          toast.success("Changes saved");
          handleClose();
        } catch {
          toast.error("Failed to update category");
        }
      } else {
        try {
          await createCategory(formData);

          toast.success("Category added");
          handleClose();
        } catch {
          toast.error("Failed to create category");
        }
      }
    });
  }

  useEffect(() => {
    if (open) {
      form.reset(
        currentRow
          ? {
              label: currentRow.label,
              image: undefined,
            }
          : {
              label: "",
              image: undefined,
            },
      );
    }
  }, [open, currentRow, form]);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>{!currentRow ? "Add category" : "Edit category"}</SheetTitle>
          <SheetDescription />
        </SheetHeader>
        <div className="p-4 overflow-auto">
          <form onSubmit={form.handleSubmit(onSubmit)} className="w-full max-w-md mx-auto">
            <FieldGroup>
              <FieldSet>
                <FieldGroup>
                  <Controller
                    name="label"
                    control={form.control}
                    render={({ field, fieldState }) => (
                      <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor="label">Name</FieldLabel>
                        <Input
                          {...field}
                          id="label"
                          aria-invalid={fieldState.invalid}
                          autoComplete="off"
                        />
                        {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                      </Field>
                    )}
                  />

                  <Controller
                    name="image"
                    control={form.control}
                    render={({ field, fieldState }) => (
                      <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor="category-image">Photo</FieldLabel>
                        <ImageUpload
                          id="category-image"
                          file={field.value}
                          existingUrl={currentRow ? imageUrl(currentRow.image) : null}
                          crop={crop}
                          onFileChange={field.onChange}
                          onCropChange={setCrop}
                          invalid={fieldState.invalid}
                          minSize={CATEGORY_PHOTO_SIZE}
                        />
                        {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                        <FieldDescription>
                          JPG, PNG or WebP, up to 15 MB. Saved as a square.
                        </FieldDescription>
                      </Field>
                    )}
                  />
                </FieldGroup>
              </FieldSet>

              <Field orientation="horizontal">
                <Button disabled={isPending} type="submit">
                  {isPending ? "Saving…" : currentRow ? "Save changes" : "Add category"}
                </Button>
              </Field>
            </FieldGroup>
          </form>
        </div>
      </SheetContent>
    </Sheet>
  );
}

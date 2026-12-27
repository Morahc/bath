"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { Controller, useForm } from "react-hook-form";
import * as z from "zod";
import * as Sentry from "@sentry/nextjs";

import { createProduct, updateProduct } from "@/actions/products";
import ImageUpload from "@/components/dashboard/image-upload";
import { Crop, DEFAULT_CROP, MAX_PHOTO_BYTES, PHOTO_TYPES, cropImage } from "@/lib/crop";
import { imageUrl, MAX_FEATURED } from "@/lib/site";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useProduct } from "@/context/product-context";
import { toast } from "sonner";
import { Checkbox } from "../ui/checkbox";

// Checks the original file; only the cropped, compressed version is uploaded.
const photoSchema = z
  .file("Add a photo")
  .max(MAX_PHOTO_BYTES, "Photos can be up to 15 MB")
  .mime([...PHOTO_TYPES], "Choose a JPG, PNG or WebP photo");

const createFormSchema = (hasInitialData: boolean) =>
  z.object({
    name: z.string().min(1, "This field is required"),
    category: z.string().min(1, "This field is required"),
    description: z.string().min(1, "This field is required"),
    price: z.coerce.number<number>().gte(1, { message: "Price must be greater than zero" }),
    featured: z.boolean().catch(false),
    image: hasInitialData ? photoSchema.optional() : photoSchema,
  });

export default function ProductForm() {
  const router = useRouter();

  const { setOpen, currentRow, categories } = useProduct();

  const [isPending, startTransition] = useTransition();
  const formSchema = useMemo(() => createFormSchema(!!currentRow), [currentRow]);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: currentRow
      ? {
          ...currentRow,
          category: currentRow.category.id.toString(),
          image: undefined,
        }
      : {
          name: "",
          category: "",
          description: "",
          price: 0,
          featured: false,
          image: undefined,
        },
  });

  const [crop, setCrop] = useState<Crop>(DEFAULT_CROP);

  function handleClose() {
    setOpen(null);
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
          const result = await updateProduct({ id: currentRow.id, formData });

          if (result?.error) {
            toast.error(result.error);
            return;
          }

          handleClose();
        } catch (error) {
          if (error instanceof Error) {
            Sentry.captureException(error, {
              tags: {
                action: "updateProduct",
                step: "unexpected",
              },
              extra: {
                errorType: error.constructor.name,
                errorMessage: error.message,
              },
              level: "error",
            });
          }
          toast.error("Failed to update product");
        }
      } else {
        try {
          const result = await createProduct(formData);

          if (result?.error) {
            toast.error(result.error);
            return;
          }

          handleClose();
        } catch (error) {
          if (error instanceof Error) {
            Sentry.captureException(error, {
              tags: {
                action: "createProduct",
                step: "unexpected",
              },
              extra: {
                errorType: error.constructor.name,
                errorMessage: error.message,
              },
              level: "error",
            });
          }

          toast.error("Failed to create product");
        }
      }
    });
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="w-full max-w-md mx-auto">
      <FieldGroup>
        <FieldSet>
          <FieldGroup>
            <Controller
              name="name"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="name">Name</FieldLabel>
                  <Input
                    {...field}
                    id="name"
                    aria-invalid={fieldState.invalid}
                    autoComplete="off"
                  />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />
            <Controller
              name="category"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="category">Category</FieldLabel>
                  <Select name={field.name} value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id="category">
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((item) => (
                        <SelectItem key={item.label} value={item.id.toString()}>
                          {item.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  {categories.length === 0 && (
                    <FieldDescription>Create a category on the Categories page first.</FieldDescription>
                  )}
                </Field>
              )}
            />
            <Controller
              name="description"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="description">Description</FieldLabel>
                  <Textarea
                    {...field}
                    id="description"
                    aria-invalid={fieldState.invalid}
                    autoComplete="off"
                  />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />
            <Controller
              name="price"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="price">Price</FieldLabel>
                  <Input
                    {...field}
                    id="price"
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
                  <FieldLabel htmlFor="product-image">Photo</FieldLabel>
                  <ImageUpload
                    id="product-image"
                    file={field.value}
                    existingUrl={currentRow ? imageUrl(currentRow.image) : null}
                    crop={crop}
                    onFileChange={field.onChange}
                    onCropChange={setCrop}
                    invalid={fieldState.invalid}
                  />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  <FieldDescription>
                    JPG, PNG or WebP, up to 15 MB. Saved as a square.
                  </FieldDescription>
                </Field>
              )}
            />

            <Controller
              name="featured"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid} orientation="horizontal">
                  <FieldLabel className="flex items-start bg-muted gap-2 border border-input rounded-lg px-2 py-4">
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      id="featured"
                    />
                    <div className="grid gap-1.5 font-normal">
                      <p className="text-sm leading-none font-medium">Set to featured</p>
                      <p className="text-muted-foreground text-sm">
                        Shows on the home page. Up to {MAX_FEATURED} products can be featured.
                      </p>
                    </div>
                  </FieldLabel>
                </Field>
              )}
            />
          </FieldGroup>
        </FieldSet>

        <Field orientation="horizontal">
          <Button disabled={isPending} type="submit">
            {currentRow ? "Update" : "Create"}
          </Button>
        </Field>
      </FieldGroup>
    </form>
  );
}

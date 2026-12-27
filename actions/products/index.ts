"use server";

import { cache } from "react";
// Loaded only when a photo is uploaded. Importing sharp at the top loads it on
// every page that reads this file, and on Windows it then clashes with the newer
// copy Next.js uses to generate share images (app/(landing)/opengraph-image.tsx).
const loadSharp = () => import("sharp").then((module) => module.default);
import { createClient, requireUser } from "@/utils/supabase/server";
import { createPublicClient } from "@/utils/supabase/public";
import * as Sentry from "@sentry/nextjs";
import type { SupabaseClient } from "@supabase/supabase-js";
import { MAX_FEATURED } from "@/lib/site";
import { toSlug } from "@/lib/utils";
import { refreshPublicPages } from "@/lib/revalidate";
import { Product } from "@/types";

// Returned rather than thrown: Next.js hides thrown server action messages in
// production, and hitting the limit is a normal outcome, not a bug for Sentry.
type ActionResult = { error: string } | undefined;

const featuredLimitError = `Only ${MAX_FEATURED} products can be featured. Unfeature another product first.`;

async function featuredLimitReached(supabase: SupabaseClient) {
  const { count, error } = await supabase
    .from("products")
    .select("id", { count: "exact", head: true })
    .eq("featured", true);

  if (error) throw error;
  return (count ?? 0) >= MAX_FEATURED;
}

type GetProductsParams = {
  page?: number;
  pageSize?: number;
  featured?: boolean;
  filters?: Record<string, string | number>;
  category?: string;
  // Matches product names and descriptions, e.g. from the dashboard search.
  search?: string;
};

export const getProducts = cache(async (params: GetProductsParams = {}) => {
  const {
    page = 1,
    pageSize = 10,
    featured,
    category,
    search,
    // filters = {}
  } = params;

  const supabase = createPublicClient();

  // Characters with a meaning in the filter syntax (commas, brackets) or as
  // wildcards (%, _) become spaces, so any search text is safe to send.
  const term = search?.replace(/[%_,()*\\"]/g, " ").trim();
  const matches = term ? `name.ilike.%${term}%,description.ilike.%${term}%` : null;

  // Filtering by category needs the inner join here too, or totalPages
  // counts every product and later pages of a category come back empty.
  let countQuery = supabase
    .from("products")
    .select(category !== undefined ? 'id, category!inner(value)' : 'id', { count: 'exact', head: true });

  if (featured !== undefined) {
    countQuery = countQuery.eq('featured', featured);
  }

  if (category !== undefined) {
    countQuery = countQuery.eq('category.value', category);
  }

  if (matches) {
    countQuery = countQuery.or(matches);
  }

  // Object.entries(filters).forEach(([key, value]) => {
  //   if (value !== undefined && value !== null) {
  //     countQuery = countQuery.eq(key, value);
  //   }
  // });

  const { count, error: countError } = await countQuery;

  if (countError) throw countError;

  const total = count || 0;
  const totalPages = Math.ceil(total / pageSize);

  const validPage = Math.max(1, Math.min(page, totalPages || 1));

  let query = supabase
    .from("products")
    .select(`*, category!inner(*)`)

  if (featured !== undefined) {
    query = query.eq('featured', featured);
  }

  if (category !== undefined) {
    query = query.eq('category.value', category);
  }

  if (matches) {
    query = query.or(matches);
  }

  const from = (validPage - 1) * pageSize;
  const to = from + pageSize - 1;

  const { data, error } = await query
    .range(from, to)
    .order('created_at', { ascending: false });

  if (error) {
    if (error) {
      Sentry.captureException(error, {
        tags: {
          action: "Get products",
          table: "products"
        },
        extra: {
          errorCode: error.code,
          errorMessage: error.message,
          errorDetails: error.details,
          hint: error.hint,
        },
        level: "error",
      });
    }
    throw error;
  }

  return {
    data: data || [],
    pagination: {
      page: validPage,
      pageSize,
      total,
      totalPages,
      isOutOfBounds: page !== validPage
    }
  };
});

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Finds a product by its slug, or by its id for links made before slugs existed.
export const getProduct = cache(async (slugOrId: string): Promise<Product | null> => {
  const supabase = createPublicClient();

  const { data, error } = await supabase
    .from("products")
    .select(`*, category!inner(*)`)
    .eq(UUID.test(slugOrId) ? "id" : "slug", slugOrId)
    .maybeSingle();

  // 42703: the slug column doesn't exist yet (migration not run) — not found.
  if (error?.code === "42703") return null;

  if (error) {
    Sentry.captureException(error, {
      tags: {
        action: "Get product",
        table: "products"
      },
      extra: {
        slugOrId,
        errorCode: error.code,
        errorMessage: error.message,
      },
      level: "error",
    });
    throw error;
  }

  return data;
});

// A slug from the product name that no other product uses: name, name-2, name-3 ...
async function uniqueSlug(supabase: SupabaseClient, name: string) {
  const base = toSlug(name);
  const { data, error } = await supabase.from("products").select("slug").like("slug", `${base}%`);

  if (error) throw error;

  const taken = new Set(data.map((product) => product.slug));
  if (!taken.has(base)) return base;

  let n = 2;
  while (taken.has(`${base}-${n}`)) n++;
  return `${base}-${n}`;
}

export const getProductIds = cache(async () => {
  const supabase = createPublicClient();
  const { data, error } = await supabase.from("products").select("id, slug, updated_at");

  if (error) {
    Sentry.captureException(error, {
      tags: {
        action: "Get product ids",
        table: "products"
      },
      level: "error",
    });
    return [];
  }

  return data as Pick<Product, "id" | "slug" | "updated_at">[];
});

export async function createProduct(formData: FormData): Promise<ActionResult> {
  const supabase = await createClient();
  await requireUser(supabase);

  const name = formData.get("name") as string;
  const description = formData.get("description") as string;
  const category = Number(formData.get("category"));
  const price = Number(formData.get("price"));
  const image = formData.get("image") as File | null;
  const featured = formData.get("featured") == "true" ? true : false

  if (!image) {
    throw new Error("Image is required");
  }

  // Checked before the upload so a rejected save leaves no orphaned image.
  if (featured && (await featuredLimitReached(supabase))) {
    return { error: featuredLimitError };
  }

  const arrayBuffer = await image.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  const sharp = await loadSharp();
  const resizedImageBuffer = await sharp(buffer)
    .resize(400, 400, {
      fit: "cover",
      position: "center",
    })
    .webp({ quality: 80 })
    .toBuffer();

  const fileExt = "webp";
  const filePath = `/${crypto.randomUUID()}.${fileExt}`;

  const { error: uploadError, data } = await supabase.storage
    .from("images")
    .upload(filePath, resizedImageBuffer, {
      contentType: "image/webp",
      cacheControl: "3600",
      upsert: false,
    });

  if (uploadError) {
    Sentry.captureException(uploadError, {
      tags: {
        action: "createProduct",
        step: "imageUpload",
        bucket: "images",
      },
      extra: {
        filePath,
        name,
        errorMessage: uploadError.message,
      },
      level: "error",
    });
    throw uploadError;
  }

  const { error } = await supabase
    .from("products")
    .insert({
      name,
      slug: await uniqueSlug(supabase, name),
      featured,
      description,
      category,
      price,
      image: data.path,
    })

  if (error) throw error;

  refreshPublicPages();
}

export async function deleteProduct(id: string) {
  const supabase = await createClient();
  await requireUser(supabase);

  const { data, error } = await supabase
    .from("products")
    .select("image, name")
    .eq("id", id)
    .single();

  if (error) throw error;

  if (data.image) {
    await supabase.storage
      .from("images")
      .remove([data.image]);
  }

  const { error: deleteError } = await supabase
    .from("products")
    .delete()
    .eq("id", id);

  if (deleteError) {
    Sentry.captureException(deleteError, {
      tags: {
        action: "deleteProduct",
        step: "databaseDelete",
        table: "products",
      },
      extra: {
        label: data.name,
        errorCode: deleteError.code,
        errorDetails: deleteError.details,
        hint: deleteError.hint,
      },
      level: "error",
    });
    throw deleteError;
  }

  refreshPublicPages();
}

export async function updateProduct({ id, formData }: { id: string, formData: FormData }): Promise<ActionResult> {
  const supabase = await createClient();
  await requireUser(supabase);

  const name = formData.get("name") as string;
  const description = formData.get("description") as string;
  const category = Number(formData.get("category"));
  const price = Number(formData.get("price"));
  const image = formData.get("image") as File | null;
  const featured = formData.get("featured") == "true" ? true : false

  const { data: existing, error: existingError } = await supabase
    .from("products")
    .select("image, featured, slug")
    .eq("id", id)
    .single();

  if (existingError) throw existingError;

  // Only a product becoming featured counts against the limit, so an
  // already-featured product can still be edited.
  if (featured && !existing.featured && (await featuredLimitReached(supabase))) {
    return { error: featuredLimitError };
  }

  let imageUrl = existing.image;

  if (image) {
    const arrayBuffer = await image.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const sharp = await loadSharp();
    const resizedImageBuffer = await sharp(buffer)
      .resize(400, 400, {
        fit: "cover",
        position: "center",
      })
      .webp({ quality: 80 })
      .toBuffer();

    const fileExt = "webp";
    const filePath = `/${crypto.randomUUID()}.${fileExt}`;

    const { error: uploadError, data } = await supabase.storage
      .from("images")
      .upload(filePath, resizedImageBuffer, {
        contentType: "image/webp",
        cacheControl: "3600",
        upsert: false,
      });

    if (uploadError) {
      Sentry.captureException(uploadError, {
        tags: {
          action: "updateProduct",
          step: "imageUpload",
          bucket: "images",
        },
        extra: {
          filePath,
          name,
          errorMessage: uploadError.message,
        },
        level: "error",
      });
      throw uploadError;
    }

    if (existing.image) {
      await supabase.storage
        .from("images")
        .remove([existing.image]);
    }

    imageUrl = data.path
  }

  const { error } = await supabase
    .from("products")
    .update({
      name,
      // A renamed product keeps its slug, so links people have shared keep working.
      ...(!existing.slug && { slug: await uniqueSlug(supabase, name) }),
      featured,
      description,
      category,
      price,
      image: imageUrl
    })
    .eq("id", id).select();

  if (error) {
    Sentry.captureException(error, {
      tags: {
        action: "updateProduct",
        step: "databaseUpdate",
        table: "products",
      },
      extra: {
        name,
        description,
        errorCode: error.code,
        errorDetails: error.details,
        hint: error.hint,
      },
      level: "error",
    });
    throw error;
  }

  refreshPublicPages();
}

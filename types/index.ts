export type Product = {
  category: Category
  created_at: string
  updated_at: string
  description: string
  id: string
  image: string
  name: string
  // Readable URL segment; null only for products made before slugs existed.
  slug: string | null
  price: number
  featured: boolean
}

export type CategoryWithCount = Pick<Category, "id" | "label" | "value" | "image"> & {
  count: number
}

export type Category = {
  created_at: string
  updated_at: string
  id: number
  image: string
  label: string
  value: string
}
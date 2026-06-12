export type ProductStatus = "ACTIVE" | "INACTIVE" | "OUT_OF_STOCK";

export type ProductVariant = {
  id: string;
  variantName: string;
  variantValue: string;
  stock: number;
};

export type ProductImage = {
  id: string;
  imageUrl: string;
};

export type Product = {
  id: string;
  pageId: string;
  pageName: string;
  name: string;
  description: string | null;
  /** Decimal serialized as a string by the API. */
  price: string;
  stock: number;
  status: ProductStatus;
  createdAt: string;
  variants: ProductVariant[];
  images: ProductImage[];
};

export type ProductVariantInput = {
  variantName: string;
  variantValue: string;
  stock: number;
};

export type CreateProductInput = {
  pageId: string;
  name: string;
  description?: string | null;
  price: number;
  stock: number;
  status?: ProductStatus;
  variants?: ProductVariantInput[];
  images?: string[];
};

export type UpdateProductInput = Omit<Partial<CreateProductInput>, "pageId">;

export type ProductFilters = {
  pageId?: string;
  status?: ProductStatus;
  search?: string;
};

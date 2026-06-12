import type { ProductStatus } from "../../generated/prisma/client.js";

export interface ProductVariantDto {
  id: string;
  variantName: string;
  variantValue: string;
  stock: number;
}

export interface ProductImageDto {
  id: string;
  imageUrl: string;
}

/** Product shape exposed to the client. Price is serialized as a string. */
export interface ProductDto {
  id: string;
  pageId: string;
  pageName: string;
  name: string;
  description: string | null;
  price: string;
  stock: number;
  status: ProductStatus;
  createdAt: string;
  variants: ProductVariantDto[];
  images: ProductImageDto[];
}

export interface ProductCreatedEventPayload {
  productId: string;
  pageId: string;
  organizationId: string;
}

import { apiClient } from "@/lib/api-client";
import type {
  CreateProductInput,
  Product,
  ProductFilters,
  UpdateProductInput,
} from "../types/product.types";

const PRODUCTS_BASE = "/products";

export const productsService = {
  list: (filters: ProductFilters = {}) =>
    apiClient<Product[]>(PRODUCTS_BASE, { params: filters }),

  getById: (id: string) => apiClient<Product>(`${PRODUCTS_BASE}/${id}`),

  create: (input: CreateProductInput) =>
    apiClient<Product>(PRODUCTS_BASE, {
      method: "POST",
      data: input,
    }),

  update: (id: string, input: UpdateProductInput) =>
    apiClient<Product>(`${PRODUCTS_BASE}/${id}`, {
      method: "PATCH",
      data: input,
    }),

  remove: (id: string) =>
    apiClient<{ message: string }>(`${PRODUCTS_BASE}/${id}`, {
      method: "DELETE",
    }),

  uploadImages: (files: File[]) => {
    const formData = new FormData();
    for (const file of files) {
      formData.append("images", file);
    }

    return apiClient<{ urls: string[] }>(`${PRODUCTS_BASE}/images`, {
      method: "POST",
      data: formData,
      headers: { "Content-Type": "multipart/form-data" },
    });
  },
};

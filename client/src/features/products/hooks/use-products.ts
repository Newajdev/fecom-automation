"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ApiError } from "@/lib/api-client";
import { productsService } from "../services/products.service";
import type {
  CreateProductInput,
  ProductFilters,
  UpdateProductInput,
} from "../types/product.types";

export const PRODUCTS_QUERY_KEY = ["products"] as const;

const productsListKey = (filters: ProductFilters) =>
  [...PRODUCTS_QUERY_KEY, "list", filters] as const;

function getErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof ApiError && error.message.trim()) {
    return error.message;
  }
  return fallback;
}

/** Products for the current organization, optionally filtered. */
export function useProducts(filters: ProductFilters = {}) {
  return useQuery({
    queryKey: productsListKey(filters),
    queryFn: () => productsService.list(filters),
    placeholderData: (previous) => previous,
  });
}

export function useCreateProduct(options?: { onSuccess?: () => void }) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateProductInput) => productsService.create(input),
    onSuccess: (product) => {
      queryClient.invalidateQueries({ queryKey: PRODUCTS_QUERY_KEY });
      toast.success(`Created ${product.name}`);
      options?.onSuccess?.();
    },
    onError: (error) => {
      toast.error(
        getErrorMessage(
          error,
          "We couldn't create this product. Please try again.",
        ),
      );
    },
  });
}

export function useUpdateProduct(options?: { onSuccess?: () => void }) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateProductInput }) =>
      productsService.update(id, input),
    onSuccess: (product) => {
      queryClient.invalidateQueries({ queryKey: PRODUCTS_QUERY_KEY });
      toast.success(`Updated ${product.name}`);
      options?.onSuccess?.();
    },
    onError: (error) => {
      toast.error(
        getErrorMessage(
          error,
          "We couldn't update this product. Please try again.",
        ),
      );
    },
  });
}

export function useUploadProductImages(options?: {
  onSuccess?: (urls: string[]) => void;
}) {
  return useMutation({
    mutationFn: (files: File[]) => productsService.uploadImages(files),
    onSuccess: ({ urls }) => {
      options?.onSuccess?.(urls);
    },
    onError: (error) => {
      toast.error(
        getErrorMessage(
          error,
          "We couldn't upload the images. Please try again.",
        ),
      );
    },
  });
}

export function useDeleteProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => productsService.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PRODUCTS_QUERY_KEY });
      toast.success("Product deleted");
    },
    onError: (error) => {
      toast.error(
        getErrorMessage(
          error,
          "We couldn't delete this product. Please try again.",
        ),
      );
    },
  });
}

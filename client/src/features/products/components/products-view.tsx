"use client";

import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { useAuthUser } from "@/features/auth/hooks/use-auth";
import { hasPermission } from "@/features/auth/rbac/access-map";
import { Permission } from "@/features/auth/rbac/permissions";
import { useProducts } from "../hooks/use-products";
import { ProductFormSheet } from "./product-form-sheet";
import { ProductList } from "./product-list";
import type { Product, ProductStatus } from "../types/product.types";

const SEARCH_DEBOUNCE_MS = 300;

export function ProductsView() {
  const { data: user } = useAuthUser();
  const canManage = user
    ? hasPermission(user.role, Permission.MANAGE_PRODUCTS)
    : false;

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [status, setStatus] = useState<ProductStatus | "">("");

  const [sheetOpen, setSheetOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  useEffect(() => {
    const timer = setTimeout(
      () => setDebouncedSearch(search.trim()),
      SEARCH_DEBOUNCE_MS,
    );
    return () => clearTimeout(timer);
  }, [search]);

  const products = useProducts({
    ...(debouncedSearch ? { search: debouncedSearch } : {}),
    ...(status ? { status } : {}),
  });

  const isFiltered = Boolean(debouncedSearch || status);

  const openCreate = () => {
    setEditingProduct(null);
    setSheetOpen(true);
  };

  const openEdit = (product: Product) => {
    setEditingProduct(product);
    setSheetOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-2xl font-semibold tracking-tight">Products</h2>
          <p className="text-muted-foreground">
            Manage catalog items, stock, and product images.
          </p>
        </div>

        {canManage ? (
          <Button onClick={openCreate}>
            <Plus className="size-4" />
            Add product
          </Button>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Input
          className="max-w-xs"
          placeholder="Search products…"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <NativeSelect
          className="w-44"
          aria-label="Filter by status"
          value={status}
          onChange={(event) =>
            setStatus(event.target.value as ProductStatus | "")
          }
        >
          <option value="">All statuses</option>
          <option value="ACTIVE">Active</option>
          <option value="INACTIVE">Inactive</option>
          <option value="OUT_OF_STOCK">Out of stock</option>
        </NativeSelect>
      </div>

      <ProductList
        products={products.data}
        isPending={products.isPending}
        isError={products.isError}
        isFiltered={isFiltered}
        canManage={canManage}
        onEdit={openEdit}
      />

      {canManage ? (
        <ProductFormSheet
          open={sheetOpen}
          onOpenChange={setSheetOpen}
          product={editingProduct}
        />
      ) : null}
    </div>
  );
}

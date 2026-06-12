"use client";

import Image from "next/image";
import { Loader2, Package, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useDeleteProduct } from "../hooks/use-products";
import type { Product, ProductStatus } from "../types/product.types";

const STATUS_STYLES: Record<
  ProductStatus,
  { label: string; className: string }
> = {
  ACTIVE: {
    label: "Active",
    className: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  },
  INACTIVE: {
    label: "Inactive",
    className: "bg-muted text-muted-foreground",
  },
  OUT_OF_STOCK: {
    label: "Out of stock",
    className: "bg-destructive/10 text-destructive",
  },
};

function StatusBadge({ status }: { status: ProductStatus }) {
  const style = STATUS_STYLES[status];

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium",
        style.className,
      )}
    >
      {style.label}
    </span>
  );
}

function formatPrice(price: string): string {
  const parsed = Number(price);
  if (!Number.isFinite(parsed)) {
    return price;
  }
  return parsed.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function ProductRow({
  product,
  canManage,
  onEdit,
}: {
  product: Product;
  canManage: boolean;
  onEdit: (product: Product) => void;
}) {
  const deleteProduct = useDeleteProduct();

  return (
    <li className="flex items-center justify-between gap-4 rounded-lg border bg-card p-4">
      <div className="flex min-w-0 items-center gap-3">
        {product.images.length > 0 ? (
          <Image
            src={product.images[0].imageUrl}
            alt={product.name}
            width={40}
            height={40}
            className="size-10 shrink-0 rounded-lg border object-cover"
          />
        ) : (
          <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
            <Package className="size-5 text-primary" />
          </div>
        )}
        <div className="min-w-0">
          <p className="truncate font-medium">{product.name}</p>
          <p className="truncate text-xs text-muted-foreground">
            {product.pageName} · {formatPrice(product.price)} ·{" "}
            {product.stock} in stock
            {product.variants.length > 0
              ? ` · ${product.variants.length} variant${product.variants.length === 1 ? "" : "s"}`
              : ""}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-3">
        <StatusBadge status={product.status} />
        {canManage ? (
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={`Edit ${product.name}`}
              onClick={() => onEdit(product)}
            >
              <Pencil className="size-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={`Delete ${product.name}`}
              disabled={deleteProduct.isPending}
              onClick={() => deleteProduct.mutate(product.id)}
            >
              {deleteProduct.isPending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Trash2 className="size-4 text-destructive" />
              )}
            </Button>
          </div>
        ) : null}
      </div>
    </li>
  );
}

export function ProductList({
  products,
  isPending,
  isError,
  isFiltered,
  canManage,
  onEdit,
}: {
  products: Product[] | undefined;
  isPending: boolean;
  isError: boolean;
  isFiltered: boolean;
  canManage: boolean;
  onEdit: (product: Product) => void;
}) {
  if (isPending) {
    return (
      <div className="flex items-center gap-2 rounded-lg border border-dashed p-6 text-sm text-muted-foreground">
        <Loader2 className="size-4 animate-spin" />
        Loading products…
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-6 text-sm text-destructive">
        We couldn&apos;t load your products. Please refresh and try again.
      </div>
    );
  }

  if (!products || products.length === 0) {
    return (
      <div className="rounded-lg border border-dashed p-8 text-center">
        <p className="font-medium">
          {isFiltered ? "No products match your filters" : "No products yet"}
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          {isFiltered
            ? "Try a different search or status filter."
            : canManage
              ? "Add your first product so the AI agent can recommend it to customers."
              : "Ask an owner or manager to add products."}
        </p>
      </div>
    );
  }

  return (
    <ul className="space-y-3">
      {products.map((product) => (
        <ProductRow
          key={product.id}
          product={product}
          canManage={canManage}
          onEdit={onEdit}
        />
      ))}
    </ul>
  );
}

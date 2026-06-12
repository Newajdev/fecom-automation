"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { zodResolver } from "@hookform/resolvers/zod";
import { ImagePlus, Loader2, Plus, Trash2, X } from "lucide-react";
import { useFieldArray, useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { FormField } from "@/features/auth/components/form-field";
import { useFacebookPages } from "@/features/facebook/hooks/use-facebook";
import {
  productFormSchema,
  type ProductFormValues,
} from "../schemas/product.schemas";
import {
  useCreateProduct,
  useUpdateProduct,
  useUploadProductImages,
} from "../hooks/use-products";
import type { Product, ProductStatus } from "../types/product.types";

const MAX_IMAGES = 5;
const ACCEPTED_IMAGE_TYPES = "image/jpeg,image/png,image/webp,image/gif";

const STATUS_OPTIONS: { value: ProductStatus; label: string }[] = [
  { value: "ACTIVE", label: "Active" },
  { value: "INACTIVE", label: "Inactive" },
  { value: "OUT_OF_STOCK", label: "Out of stock" },
];

function getDefaultValues(product: Product | null): ProductFormValues {
  if (!product) {
    return {
      pageId: "",
      name: "",
      description: "",
      price: "",
      stock: "",
      status: "ACTIVE",
      images: [],
      variants: [],
    };
  }

  return {
    pageId: product.pageId,
    name: product.name,
    description: product.description ?? "",
    price: product.price,
    stock: String(product.stock),
    status: product.status,
    images: product.images.map((image) => ({ url: image.imageUrl })),
    variants: product.variants.map((variant) => ({
      variantName: variant.variantName,
      variantValue: variant.variantValue,
      stock: String(variant.stock),
    })),
  };
}

type ProductFormSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** When set, the sheet edits this product instead of creating a new one. */
  product: Product | null;
};

export function ProductFormSheet({
  open,
  onOpenChange,
  product,
}: ProductFormSheetProps) {
  const { data: pages } = useFacebookPages();
  const isEditing = Boolean(product);

  const close = () => onOpenChange(false);
  const createProduct = useCreateProduct({ onSuccess: close });
  const updateProduct = useUpdateProduct({ onSuccess: close });
  const isPending = createProduct.isPending || updateProduct.isPending;

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: getDefaultValues(product),
  });

  const imageFields = useFieldArray({ control, name: "images" });
  const variantFields = useFieldArray({ control, name: "variants" });

  const fileInputRef = useRef<HTMLInputElement>(null);
  const uploadImages = useUploadProductImages({
    onSuccess: (urls) => {
      urls.forEach((url) => imageFields.append({ url }));
    },
  });

  const handleFilesSelected = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) {
      return;
    }

    const remainingSlots = MAX_IMAGES - imageFields.fields.length;
    const files = Array.from(fileList).slice(0, remainingSlots);

    if (files.length > 0) {
      uploadImages.mutate(files);
    }
  };

  useEffect(() => {
    if (open) {
      reset(getDefaultValues(product));
    }
  }, [open, product, reset]);

  const onSubmit = (values: ProductFormValues) => {
    const payload = {
      name: values.name,
      description: values.description ? values.description : null,
      price: Number(values.price),
      stock: Number(values.stock),
      status: values.status,
      images: values.images.map((image) => image.url),
      variants: values.variants.map((variant) => ({
        variantName: variant.variantName,
        variantValue: variant.variantValue,
        stock: Number(variant.stock),
      })),
    };

    if (product) {
      updateProduct.mutate({ id: product.id, input: payload });
    } else {
      createProduct.mutate({ ...payload, pageId: values.pageId });
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-lg">
        <SheetHeader>
          <SheetTitle>{isEditing ? "Edit product" : "Add product"}</SheetTitle>
          <SheetDescription>
            {isEditing
              ? "Update the catalog details for this product."
              : "Add a new item to your page's catalog."}
          </SheetDescription>
        </SheetHeader>

        <form
          className="flex min-h-0 flex-1 flex-col"
          onSubmit={handleSubmit(onSubmit)}
          noValidate
        >
          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 pb-4">
            <FormField
              label="Facebook page"
              htmlFor="pageId"
              error={errors.pageId?.message}
            >
              <NativeSelect
                id="pageId"
                disabled={isEditing}
                aria-invalid={Boolean(errors.pageId)}
                {...register("pageId")}
              >
                <option value="">Select a page</option>
                {(pages ?? []).map((page) => (
                  <option key={page.id} value={page.id}>
                    {page.pageName}
                  </option>
                ))}
              </NativeSelect>
            </FormField>

            <FormField label="Name" htmlFor="name" error={errors.name?.message}>
              <Input
                id="name"
                placeholder="Cotton T-shirt"
                aria-invalid={Boolean(errors.name)}
                {...register("name")}
              />
            </FormField>

            <FormField
              label="Description (optional)"
              htmlFor="description"
              error={errors.description?.message}
            >
              <Textarea
                id="description"
                placeholder="Details the AI agent can use when answering customers"
                aria-invalid={Boolean(errors.description)}
                {...register("description")}
              />
            </FormField>

            <div className="grid grid-cols-2 gap-4">
              <FormField
                label="Price"
                htmlFor="price"
                error={errors.price?.message}
              >
                <Input
                  id="price"
                  inputMode="decimal"
                  placeholder="499.00"
                  aria-invalid={Boolean(errors.price)}
                  {...register("price")}
                />
              </FormField>

              <FormField
                label="Stock"
                htmlFor="stock"
                error={errors.stock?.message}
              >
                <Input
                  id="stock"
                  inputMode="numeric"
                  placeholder="25"
                  aria-invalid={Boolean(errors.stock)}
                  {...register("stock")}
                />
              </FormField>
            </div>

            <FormField
              label="Status"
              htmlFor="status"
              error={errors.status?.message}
            >
              <NativeSelect
                id="status"
                aria-invalid={Boolean(errors.status)}
                {...register("status")}
              >
                {STATUS_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </NativeSelect>
            </FormField>

            <fieldset className="space-y-2">
              <div className="flex items-center justify-between">
                <legend className="text-sm font-medium">Images</legend>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={
                    uploadImages.isPending ||
                    imageFields.fields.length >= MAX_IMAGES
                  }
                  onClick={() => fileInputRef.current?.click()}
                >
                  {uploadImages.isPending ? (
                    <Loader2 className="size-3.5 animate-spin" />
                  ) : (
                    <ImagePlus className="size-3.5" />
                  )}
                  Upload images
                </Button>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept={ACCEPTED_IMAGE_TYPES}
                multiple
                className="hidden"
                onChange={(event) => {
                  handleFilesSelected(event.target.files);
                  event.target.value = "";
                }}
              />

              {imageFields.fields.length === 0 && !uploadImages.isPending ? (
                <p className="text-sm text-muted-foreground">
                  Upload up to {MAX_IMAGES} images (JPEG, PNG, WebP, or GIF —
                  max 5MB each).
                </p>
              ) : (
                <ul className="flex flex-wrap gap-2">
                  {imageFields.fields.map((field, index) => (
                    <li key={field.id} className="group relative">
                      <Image
                        src={field.url}
                        alt={`Product image ${index + 1}`}
                        width={80}
                        height={80}
                        className="size-20 rounded-lg border object-cover"
                      />
                      <Button
                        type="button"
                        variant="destructive"
                        size="icon-sm"
                        className="absolute -top-2 -right-2 size-5 rounded-full"
                        aria-label="Remove image"
                        onClick={() => imageFields.remove(index)}
                      >
                        <X className="size-3" />
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
            </fieldset>

            <fieldset className="space-y-2">
              <div className="flex items-center justify-between">
                <legend className="text-sm font-medium">Variants</legend>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    variantFields.append({
                      variantName: "",
                      variantValue: "",
                      stock: "0",
                    })
                  }
                >
                  <Plus className="size-3.5" />
                  Add variant
                </Button>
              </div>
              {variantFields.fields.map((field, index) => {
                const variantErrors = errors.variants?.[index];
                const errorMessage =
                  variantErrors?.variantName?.message ??
                  variantErrors?.variantValue?.message ??
                  variantErrors?.stock?.message;

                return (
                  <div key={field.id} className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Input
                        placeholder="Size"
                        aria-invalid={Boolean(variantErrors?.variantName)}
                        {...register(`variants.${index}.variantName`)}
                      />
                      <Input
                        placeholder="XL"
                        aria-invalid={Boolean(variantErrors?.variantValue)}
                        {...register(`variants.${index}.variantValue`)}
                      />
                      <Input
                        className="w-24 shrink-0"
                        inputMode="numeric"
                        placeholder="Stock"
                        aria-invalid={Boolean(variantErrors?.stock)}
                        {...register(`variants.${index}.stock`)}
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        aria-label="Remove variant"
                        onClick={() => variantFields.remove(index)}
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </div>
                    {errorMessage ? (
                      <p className="text-sm text-destructive" role="alert">
                        {errorMessage}
                      </p>
                    ) : null}
                  </div>
                );
              })}
            </fieldset>
          </div>

          <div className="flex justify-end gap-2 border-t p-4">
            <Button type="button" variant="outline" onClick={close}>
              Cancel
            </Button>
            <Button type="submit" disabled={isPending || uploadImages.isPending}>
              {isPending ? <Loader2 className="animate-spin" /> : null}
              {isEditing ? "Save changes" : "Create product"}
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}

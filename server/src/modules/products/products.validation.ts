import { z } from "zod";

const productStatusSchema = z.enum(["ACTIVE", "INACTIVE", "OUT_OF_STOCK"]);

const variantSchema = z.object({
  variantName: z.string().trim().min(1, "Variant name is required").max(100),
  variantValue: z.string().trim().min(1, "Variant value is required").max(100),
  stock: z.number().int().min(0),
});

const imageUrlSchema = z
  .string()
  .trim()
  .url("Image must be a valid URL")
  .max(2048);

export const createProductSchema = z.object({
  pageId: z.string().uuid(),
  name: z.string().trim().min(1, "Product name is required").max(200),
  description: z.string().trim().max(5000).nullish(),
  price: z.number().positive("Price must be greater than 0").max(99_999_999.99),
  stock: z.number().int().min(0),
  status: productStatusSchema.optional(),
  variants: z.array(variantSchema).max(50).optional(),
  images: z.array(imageUrlSchema).max(10).optional(),
});

export const updateProductSchema = createProductSchema
  .omit({ pageId: true })
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "Provide at least one field to update",
  });

export const productIdParamsSchema = z.object({
  id: z.string().uuid(),
});

export const listProductsQuerySchema = z.object({
  pageId: z.string().uuid().optional(),
  status: productStatusSchema.optional(),
  search: z.string().trim().min(1).max(200).optional(),
});

export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
export type ListProductsQuery = z.infer<typeof listProductsQuerySchema>;

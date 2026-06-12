import { z } from "zod";

const integerString = (label: string) =>
  z
    .string()
    .trim()
    .min(1, `${label} is required`)
    .regex(/^\d+$/, `${label} must be a whole number`);

export const productFormSchema = z.object({
  pageId: z.string().min(1, "Select a Facebook page"),
  name: z.string().trim().min(1, "Product name is required").max(200),
  description: z.string().trim().max(5000),
  price: z
    .string()
    .trim()
    .min(1, "Price is required")
    .refine((value) => {
      const parsed = Number(value);
      return Number.isFinite(parsed) && parsed > 0;
    }, "Enter a price greater than 0"),
  stock: integerString("Stock"),
  status: z.enum(["ACTIVE", "INACTIVE", "OUT_OF_STOCK"]),
  images: z.array(
    z.object({
      url: z.string().trim().url("Enter a valid image URL"),
    }),
  ),
  variants: z.array(
    z.object({
      variantName: z.string().trim().min(1, "Required").max(100),
      variantValue: z.string().trim().min(1, "Required").max(100),
      stock: integerString("Stock"),
    }),
  ),
});

export type ProductFormValues = z.infer<typeof productFormSchema>;

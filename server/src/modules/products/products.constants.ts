export const PRODUCT_ROUTES = {
  ROOT: "/",
  BY_ID: "/:id",
  IMAGES: "/images",
} as const;

/** Multipart field name used when uploading product images. */
export const PRODUCT_IMAGE_FIELD = "images";

export const MAX_IMAGES_PER_UPLOAD = 5;
export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;

export const ALLOWED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
];

/** Cloudinary folder prefix; the organization id is appended per upload. */
export const PRODUCT_IMAGE_FOLDER = "fcommerce/products";

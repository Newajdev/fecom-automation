import type { NextFunction, Request, Response } from "express";
import multer, { MulterError } from "multer";
import { ValidationError } from "../../common/errors/app-error.js";
import {
  ALLOWED_IMAGE_MIME_TYPES,
  MAX_IMAGE_SIZE_BYTES,
  MAX_IMAGES_PER_UPLOAD,
  PRODUCT_IMAGE_FIELD,
} from "./products.constants.js";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_IMAGE_SIZE_BYTES,
    files: MAX_IMAGES_PER_UPLOAD,
  },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_IMAGE_MIME_TYPES.includes(file.mimetype)) {
      cb(null, true);
      return;
    }
    cb(new ValidationError("Only JPEG, PNG, WebP, or GIF images are allowed"));
  },
});

/** Parses multipart image uploads and maps multer errors to API errors. */
export function parseProductImages(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  upload.array(PRODUCT_IMAGE_FIELD, MAX_IMAGES_PER_UPLOAD)(req, res, (err) => {
    if (err instanceof MulterError) {
      if (err.code === "LIMIT_FILE_SIZE") {
        next(
          new ValidationError(
            `Each image must be ${Math.floor(MAX_IMAGE_SIZE_BYTES / (1024 * 1024))}MB or smaller`,
          ),
        );
        return;
      }
      if (err.code === "LIMIT_FILE_COUNT" || err.code === "LIMIT_UNEXPECTED_FILE") {
        next(
          new ValidationError(
            `You can upload up to ${MAX_IMAGES_PER_UPLOAD} images at a time`,
          ),
        );
        return;
      }
      next(new ValidationError(err.message));
      return;
    }

    next(err);
  });
}

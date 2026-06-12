import { v2 as cloudinary } from "cloudinary";
import { AppError } from "../../common/errors/app-error.js";
import { env } from "../../config/env.js";

let configured = false;

function getCloudinary(): typeof cloudinary {
  if (
    !env.CLOUDINARY_CLOUD_NAME ||
    !env.CLOUDINARY_API_KEY ||
    !env.CLOUDINARY_API_SECRET
  ) {
    throw new AppError(
      "Image uploads are not configured on the server",
      503,
      "CLOUDINARY_NOT_CONFIGURED",
    );
  }

  if (!configured) {
    cloudinary.config({
      cloud_name: env.CLOUDINARY_CLOUD_NAME,
      api_key: env.CLOUDINARY_API_KEY,
      api_secret: env.CLOUDINARY_API_SECRET,
      secure: true,
    });
    configured = true;
  }

  return cloudinary;
}

/** Uploads an in-memory image buffer and resolves with its secure URL. */
export function uploadImageBuffer(
  buffer: Buffer,
  folder: string,
): Promise<string> {
  const client = getCloudinary();

  return new Promise((resolve, reject) => {
    const stream = client.uploader.upload_stream(
      { folder, resource_type: "image" },
      (error, result) => {
        if (error || !result) {
          reject(error ?? new Error("Cloudinary returned no result"));
          return;
        }
        resolve(result.secure_url);
      },
    );

    stream.end(buffer);
  });
}

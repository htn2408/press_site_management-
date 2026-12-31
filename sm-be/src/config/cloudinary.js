import { v2 as cloudinary } from "cloudinary";
import { env } from "./env.js";
import { AppError } from "../errors/AppErrors.js";

export function isCloudinaryConfigured() {
  return Boolean(env.cloudinary.cloudName && env.cloudinary.apiKey && env.cloudinary.apiSecret);
}

if (isCloudinaryConfigured()) {
  cloudinary.config({
    cloud_name: env.cloudinary.cloudName,
    api_key: env.cloudinary.apiKey,
    api_secret: env.cloudinary.apiSecret,
    secure: true,
  });
}

export function uploadBufferToCloudinary(
  buffer,
  { folder = "bao_van_hoa/articles", resourceType = "image" } = {}
) {
  if (!isCloudinaryConfigured()) {
    return Promise.reject(
      new AppError("Chưa cấu hình đầy đủ thông tin Cloudinary trong .env", 500)
    );
  }

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: resourceType,
        quality: "auto",
        fetch_format: "auto",
      },
      (error, result) => {
        if (error) {
          return reject(new AppError("Không thể tải ảnh lên Cloudinary", 502, error.message));
        }
        return resolve({
          publicId: result.public_id,
          url: result.secure_url,
          width: result.width ?? null,
          height: result.height ?? null,
          format: result.format ?? null,
          bytes: result.bytes ?? null,
        });
      }
    );

    stream.end(buffer);
  });
}

export { cloudinary };

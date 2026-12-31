import crypto from "node:crypto";
import { uploadBufferToCloudinary } from "../config/cloudinary.js";
import * as mediaRepository from "../repositories/mediaRepository.js";
import * as userRepository from "../repositories/userRepository.js";
import { BadRequestError, UnauthorizedError } from "../errors/AppErrors.js";
import { mapMediaAsset } from "../utils/articleMapper.js";
import { assertValidImageBuffer } from "../utils/imageValidator.js";

export async function uploadImage(file, currentUser) {
  if (!file || !file.buffer) {
    throw new BadRequestError("Vui lòng chọn tệp ảnh cần tải lên");
  }

  const detectedMime = assertValidImageBuffer(file.buffer);

  const user = await userRepository.findById(currentUser.id);
  if (!user) {
    throw new UnauthorizedError("Tài khoản không tồn tại trong hệ thống");
  }

  const uploaded = await uploadBufferToCloudinary(file.buffer, {
    folder: "bao_van_hoa/articles",
    resourceType: "image",
  });

  const mediaId = `med_${crypto.randomUUID().replace(/-/g, "").slice(0, 16)}`;
  const asset = await mediaRepository.create({
    id: mediaId,
    url: uploaded.url,
    original_name: file.originalname?.slice(0, 255) || null,
    mime_type: detectedMime,
    width: uploaded.width,
    height: uploaded.height,
    uploaded_by: user.id,
  });

  return mapMediaAsset(asset);
}

export async function listMedia(currentUser, { page, pageSize }) {
  const skip = (page - 1) * pageSize;
  const [rows, total] = await Promise.all([
    mediaRepository.findManyByUploader({ uploadedBy: currentUser.id, skip, take: pageSize }),
    mediaRepository.countByUploader(currentUser.id),
  ]);

  return {
    items: rows.map(mapMediaAsset),
    page,
    pageSize,
    total,
  };
}

import multer from "multer";
import { BadRequestError } from "../errors/AppErrors.js";

const ALLOWED_IMAGE_MIME_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;

const storage = multer.memoryStorage();

export const uploadSingleImage = multer({
  storage,
  limits: {
    fileSize: MAX_IMAGE_SIZE_BYTES,
  },
  fileFilter(_req, file, cb) {
    if (!ALLOWED_IMAGE_MIME_TYPES.has(file.mimetype)) {
      return cb(new BadRequestError("Chỉ hỗ trợ định dạng ảnh JPG, PNG hoặc WebP"));
    }
    return cb(null, true);
  },
}).single("file");

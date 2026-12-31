import { AppError } from "../errors/AppErrors.js";

export function notFoundHandler(req, res) {
  res.status(404).json({
    error: `Không tìm thấy đường dẫn: ${req.method} ${req.originalUrl}`,
  });
}

export function errorHandler(err, _req, res, _next) {
  if (err instanceof AppError) {
    return res.status(err.status).json({
      error: err.message,
      ...(err.details ? { details: err.details } : {}),
    });
  }

  if (err?.code === "LIMIT_FILE_SIZE") {
    return res.status(400).json({
      error: "Dung lượng tệp vượt quá giới hạn cho phép",
    });
  }

  if (err?.code === "P2002") {
    return res.status(409).json({
      error: "Dữ liệu bị trùng lặp trong hệ thống",
    });
  }
  if (err?.code === "P2025") {
    return res.status(404).json({
      error: "Không tìm thấy bản ghi yêu cầu",
    });
  }
  if (err?.code === "P2003") {
    return res.status(400).json({
      error: "Tham chiếu dữ liệu liên kết không hợp lệ",
    });
  }

  if (err?.type === "entity.parse.failed") {
    return res.status(400).json({
      error: "Định dạng dữ liệu JSON không hợp lệ",
    });
  }

  console.error("[sm-be error]", err);
  return res.status(500).json({
    error: "Lỗi máy chủ nội bộ",
  });
}

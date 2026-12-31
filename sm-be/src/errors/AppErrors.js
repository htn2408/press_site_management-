export class AppError extends Error {
  constructor(message, status = 500, details = null) {
    super(message);
    this.name = this.constructor.name;
    this.status = status;
    this.details = details;
  }
}

export class BadRequestError extends AppError {
  constructor(message = "Dữ liệu đầu vào không hợp lệ", details = null) {
    super(message, 400, details);
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = "Bạn cần đăng nhập để thực hiện thao tác này") {
    super(message, 401);
  }
}

export class ForbiddenError extends AppError {
  constructor(message = "Bạn không có quyền thực hiện thao tác này") {
    super(message, 403);
  }
}

export class NotFoundError extends AppError {
  constructor(message = "Không tìm thấy tài nguyên yêu cầu") {
    super(message, 404);
  }
}

export class DuplicateResourceError extends AppError {
  constructor(message = "Tài nguyên đã tồn tại trong hệ thống") {
    super(message, 409);
  }
}

export class ConflictError extends AppError {
  constructor(
    message = "Bài viết đã được cập nhật ở nơi khác, vui lòng tải lại trước khi lưu tiếp",
    details = null
  ) {
    super(message, 409, details);
  }
}

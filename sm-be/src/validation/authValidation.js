import { BadRequestError } from "../errors/AppErrors.js";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateLoginPayload(body) {
  if (!body || typeof body !== "object") {
    throw new BadRequestError("Vui lòng nhập email và mật khẩu để đăng nhập");
  }

  const email = String(body.email || "").trim().toLowerCase();
  if (!email) {
    throw new BadRequestError("Vui lòng nhập địa chỉ email");
  }
  if (email.length > 180 || !EMAIL_REGEX.test(email)) {
    throw new BadRequestError("Địa chỉ email không đúng định dạng");
  }

  const password = typeof body.password === "string" ? body.password : "";
  if (!password) {
    throw new BadRequestError("Vui lòng nhập mật khẩu");
  }
  if (password.length > 128) {
    throw new BadRequestError("Mật khẩu không hợp lệ");
  }

  return { email, password };
}

import { z } from "zod";

/* Quy tắc khớp `docs/api/auth.md`; backend vẫn kiểm tra lại. */

const fullName = z
  .string()
  .trim()
  .min(1, "Họ tên không được để trống")
  .max(100, "Họ tên tối đa 100 ký tự");

const email = z
  .string()
  .trim()
  .min(1, "Email không được để trống")
  .max(255, "Email tối đa 255 ký tự")
  .regex(z.regexes.email, "Email không đúng định dạng");

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Mật khẩu không được để trống"),
});

export const profileSchema = z.object({
  fullName,
});

export const registerSchema = z
  .object({
    fullName,
    email,
    password: z
      .string()
      .min(8, "Mật khẩu phải có ít nhất 8 ký tự")
      .max(64, "Mật khẩu tối đa 64 ký tự")
      // Giới hạn của BCrypt: ký tự có dấu chiếm nhiều byte.
      .refine(
        (value) => new TextEncoder().encode(value).length <= 72,
        "Mật khẩu quá dài, hãy bớt ký tự có dấu",
      ),
    confirmPassword: z.string().min(1, "Vui lòng nhập lại mật khẩu"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Mật khẩu xác nhận không khớp",
  });

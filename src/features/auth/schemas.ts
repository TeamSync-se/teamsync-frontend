import { z } from "zod";

/* Quy tắc khớp `docs/api/auth.md`; backend vẫn kiểm tra lại. */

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

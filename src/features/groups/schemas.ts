import { z } from "zod";

/* Quy tắc khớp `docs/api/groups.md`; backend vẫn kiểm tra lại. */
export const createGroupSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Tên nhóm không được để trống")
    .max(100, "Tên nhóm tối đa 100 ký tự"),
  description: z.string().trim().max(500, "Mô tả nhóm tối đa 500 ký tự"),
});

/* Mục 11 (sửa thông tin nhóm) có cùng giới hạn độ dài và quy tắc với mục 2 (tạo nhóm). */
export const updateGroupSchema = createGroupSchema;

/* Mục 7 (gửi lời mời): email bỏ khoảng trắng hai đầu, đúng định dạng, tối đa 255 ký tự. */
export const inviteMemberSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Email không được để trống")
    .max(255, "Email tối đa 255 ký tự")
    .regex(z.regexes.email, "Email không đúng định dạng"),
});

import { z } from "zod";
import type { CreateTaskRequest } from "@/features/tasks/types";

export const MAX_TASK_TITLE_CODE_POINTS = 255;

const ISO_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const POSITIVE_INT_PATTERN = /^[1-9]\d*$/;

const vietnamDatePartsFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Ho_Chi_Minh",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** Lấy ngày hiện tại `yyyy-MM-dd` theo múi giờ Việt Nam (`Asia/Ho_Chi_Minh`). */
export function getTodayInVietnam(): string {
  const parts = vietnamDatePartsFormatter.formatToParts(new Date());
  const year = parts.find((part) => part.type === "year")?.value ?? "1970";
  const month = parts.find((part) => part.type === "month")?.value ?? "01";
  const day = parts.find((part) => part.type === "day")?.value ?? "01";
  return `${year}-${month}-${day}`;
}

/** Kiểm tra chuỗi ngày `yyyy-MM-dd` có tồn tại thật trên lịch Dương hay không. */
export function isValidIsoCalendarDate(raw: string): boolean {
  const match = ISO_DATE_PATTERN.exec(raw);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const check = new Date(Date.UTC(year, month - 1, day));
  return (
    check.getUTCFullYear() === year &&
    check.getUTCMonth() === month - 1 &&
    check.getUTCDate() === day
  );
}

/* Quy tắc khớp mục 3 của `docs/api/tasks.md` (BE #20); backend vẫn kiểm tra lại. */
export const createTaskSchema = z.object({
  title: z
    .string()
    .refine(
      (value) => value.trim().length > 0,
      "Tên nhiệm vụ không được để trống",
    )
    .refine(
      (value) =>
        Array.from(value.trim()).length <= MAX_TASK_TITLE_CODE_POINTS,
      `Tên nhiệm vụ tối đa ${MAX_TASK_TITLE_CODE_POINTS} ký tự`,
    ),
  description: z.string(),
  assigneeId: z
    .string()
    .refine(
      (value) =>
        POSITIVE_INT_PATTERN.test(value.trim()) &&
        Number.isSafeInteger(Number(value.trim())),
      "Người phụ trách không được để trống",
    ),
  dueDate: z.string().superRefine((value, ctx) => {
    const trimmed = value.trim();
    if (trimmed === "") {
      ctx.addIssue({
        code: "custom",
        message: "Hạn chót không được để trống",
      });
      return;
    }
    if (!isValidIsoCalendarDate(trimmed)) {
      ctx.addIssue({
        code: "custom",
        message: "Chọn ngày hợp lệ với năm gồm bốn chữ số",
      });
      return;
    }
    if (trimmed < getTodayInVietnam()) {
      ctx.addIssue({
        code: "custom",
        message: "Hạn chót không được ở trong quá khứ",
      });
    }
  }),
});

export type CreateTaskFormValues = z.infer<typeof createTaskSchema>;

/** Chuyển giá trị form đã qua kiểm tra sang payload chuẩn gửi lên `POST /api/groups/{groupId}/tasks`. */
export function toCreateTaskRequest(
  values: CreateTaskFormValues,
): CreateTaskRequest {
  const trimmedDescription = values.description.trim();
  return {
    title: values.title.trim(),
    ...(trimmedDescription !== "" ? { description: trimmedDescription } : {}),
    assigneeId: Number(values.assigneeId.trim()),
    dueDate: values.dueDate.trim(),
  };
}

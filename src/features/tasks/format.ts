import {
  DEFAULT_TASK_PAGE_SIZE,
  MAX_TASK_PAGE_SIZE,
  MIN_TASK_PAGE_SIZE,
} from "@/features/tasks/constants";
import type {
  NormalizedTaskListQuery,
  TaskListQuery,
} from "@/features/tasks/types";

const DATE_ONLY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const POSITIVE_INT_PATTERN = /^[1-9]\d*$/;

const VN_DATE_TIME_FORMATTER = new Intl.DateTimeFormat("vi-VN", {
  timeZone: "Asia/Ho_Chi_Minh",
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

/** Chuyển chuỗi tham số URL thành ID nguyên dương hợp lệ; trả `null` nếu sai định dạng. */
export function parsePositiveIntId(raw: string): number | null {
  if (!POSITIVE_INT_PATTERN.test(raw)) return null;
  const parsed = Number(raw);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null;
}

/** Hiển thị ngày `yyyy-MM-dd` sang `dd/MM/yyyy` mà không chuyển qua `Date` UTC để tránh lệch ngày. */
export function formatDueDate(dueDate: string): string {
  const match = DATE_ONLY_PATTERN.exec(dueDate);
  if (!match) return dueDate;
  return `${match[3]}/${match[2]}/${match[1]}`;
}

/** Đổi chuỗi thời điểm ISO 8601 UTC (`Z`) sang giờ Việt Nam (`Asia/Ho_Chi_Minh`). */
export function formatDateTimeVi(isoUtc: string): string {
  const date = new Date(isoUtc);
  if (Number.isNaN(date.getTime())) return isoUtc;
  return VN_DATE_TIME_FORMATTER.format(date);
}

/** Lấy ký tự đại diện ngắn gọn hiển thị trong vòng tròn avatar người phụ trách/người tạo. */
export function getAvatarInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  return parts[parts.length - 1].charAt(0).toUpperCase();
}

/** Chuẩn hóa tham số tìm kiếm, lọc và phân trang theo quy tắc hợp đồng `docs/api/tasks.md`. */
export function normalizeTaskListQuery(
  query: TaskListQuery = {},
): NormalizedTaskListQuery {
  const trimmedQ = query.q?.trim();
  const q = trimmedQ ? trimmedQ : undefined;
  const assigneeId =
    typeof query.assigneeId === "number" &&
    Number.isSafeInteger(query.assigneeId) &&
    query.assigneeId > 0
      ? query.assigneeId
      : undefined;
  const page =
    typeof query.page === "number" &&
    Number.isFinite(query.page) &&
    query.page >= 0
      ? Math.trunc(query.page)
      : 0;
  const rawSize =
    typeof query.size === "number" && Number.isFinite(query.size)
      ? Math.trunc(query.size)
      : DEFAULT_TASK_PAGE_SIZE;
  const size = Math.min(MAX_TASK_PAGE_SIZE, Math.max(MIN_TASK_PAGE_SIZE, rawSize));

  return {
    q,
    status: query.status,
    assigneeId,
    page,
    size,
  };
}

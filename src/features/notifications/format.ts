import type { AppNotification } from "@/features/notifications/types";

const dateTime = new Intl.DateTimeFormat("vi-VN", {
  timeZone: "Asia/Ho_Chi_Minh", dateStyle: "short", timeStyle: "short",
});

export function notificationTime(iso: string): string {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? "Không rõ thời gian" : dateTime.format(date);
}

export function isPositiveId(id: number): boolean {
  return Number.isSafeInteger(id) && id > 0;
}

/** Chỉ dựng route nội bộ từ loại đích được hỗ trợ và ID biểu diễn chính xác. */
export function notificationTarget(item: AppNotification): string | null {
  if (!isPositiveId(item.groupId) || !isPositiveId(item.targetId)) return null;
  const segment = item.targetType === "TASK" ? "tasks"
    : item.targetType === "MEETING" ? "meetings" : null;
  return segment ? `/groups/${item.groupId}/${segment}/${item.targetId}` : null;
}

export function isNotification(raw: unknown): raw is AppNotification {
  if (typeof raw !== "object" || raw === null) return false;
  const item = raw as Record<string, unknown>;
  return typeof item.id === "number" && isPositiveId(item.id)
    && typeof item.groupId === "number" && typeof item.targetId === "number"
    && typeof item.type === "string" && typeof item.targetType === "string"
    && typeof item.content === "string" && typeof item.isRead === "boolean"
    && (item.readAt === null || typeof item.readAt === "string")
    && typeof item.createdAt === "string";
}

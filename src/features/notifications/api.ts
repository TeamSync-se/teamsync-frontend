import { apiFetch, ApiError } from "@/lib/api-client";
import type { Page } from "@/lib/api-types";
import { isPositiveId } from "@/features/notifications/format";
import type { AppNotification, ReadFilter } from "@/features/notifications/types";

export function getNotifications(filter: ReadFilter, page = 0, size = 20, signal?: AbortSignal) {
  return apiFetch<Page<AppNotification>>("/api/notifications", {
    query: { page, size, isRead: filter === "all" ? undefined : filter === "read" }, signal,
  });
}

export function markNotificationRead(id: number): Promise<AppNotification> {
  if (!isPositiveId(id)) return Promise.reject(new ApiError(400, "ID thông báo không hợp lệ.", "BAD_REQUEST"));
  return apiFetch(`/api/notifications/${id}/read`, { method: "PATCH" });
}

export function markAllNotificationsRead(): Promise<{ updatedCount: number }> {
  return apiFetch("/api/notifications/read-all", { method: "PATCH" });
}

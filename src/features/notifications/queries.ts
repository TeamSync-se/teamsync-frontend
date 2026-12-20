import type { QueryClient } from "@tanstack/react-query";
import type { Page } from "@/lib/api-types";
import type { AppNotification, ReadFilter } from "@/features/notifications/types";

export const notificationKeys = {
  all: ["notifications"] as const,
  lists: ["notifications", "list"] as const,
  list: (filter: ReadFilter, page: number) => ["notifications", "list", filter, page] as const,
  unread: ["notifications", "unread-count"] as const,
};

export function refreshNotifications(client: QueryClient) {
  return client.invalidateQueries({ queryKey: notificationKeys.all }, { throwOnError: true });
}

/** Không che lỗi khi chỉ một trong các truy vấn đang dùng đã tải lại được. */
export function notificationQueriesRecovered(client: QueryClient) {
  const active = client.getQueryCache().findAll({ queryKey: notificationKeys.all, type: "active" });
  return active.length > 0 && active.every(({ state }) =>
    state.status === "success" && state.fetchStatus === "idle" && !state.isInvalidated,
  );
}

/** Giữ dữ liệu đã được PATCH xác nhận; tổng số sẽ lấy lại từ REST. */
export function applyReadResponse(page: Page<AppNotification> | undefined, saved: AppNotification) {
  if (!page) return page;
  return { ...page, items: page.items.map((item) => item.id === saved.id ? saved : item) };
}

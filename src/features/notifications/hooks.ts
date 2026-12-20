"use client";

import { useQuery } from "@tanstack/react-query";
import { getNotifications } from "@/features/notifications/api";
import { notificationKeys } from "@/features/notifications/queries";
import type { ReadFilter } from "@/features/notifications/types";

export function useNotificationList(enabled: boolean, filter: ReadFilter, page: number) {
  return useQuery({
    queryKey: notificationKeys.list(filter, page),
    queryFn: ({ signal }) => getNotifications(filter, page, 20, signal),
    enabled,
  });
}

export function useUnreadCount(enabled: boolean) {
  return useQuery({
    queryKey: notificationKeys.unread,
    queryFn: ({ signal }) => getNotifications("unread", 0, 1, signal),
    enabled,
  });
}

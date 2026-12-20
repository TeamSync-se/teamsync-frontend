"use client";

import { useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { markAllNotificationsRead, markNotificationRead } from "@/features/notifications/api";
import { NotificationItemRecovery } from "@/features/notifications/item-recovery";
import { applyReadResponse, notificationKeys, notificationQueriesRecovered, refreshNotifications } from "@/features/notifications/queries";
import type { AppNotification, NotificationItemError } from "@/features/notifications/types";
import { ApiError } from "@/lib/api-client";
import type { Page } from "@/lib/api-types";
import { errorMessage } from "@/lib/form-errors";
import { getSessionVersion } from "@/lib/session";

export function useNotificationActions() {
  const client = useQueryClient();
  const [version] = useState(getSessionVersion);
  const current = () => version === getSessionVersion();
  const locks = useRef(new Set<number>());
  const allLock = useRef(false);
  const itemRecovery = useRef(new NotificationItemRecovery());
  const [pending, setPending] = useState<ReadonlySet<number>>(new Set());
  const [allPending, setAllPending] = useState(false);
  const [errors, setErrors] = useState<Record<number, NotificationItemError>>({});
  const [gone, setGone] = useState<ReadonlySet<number>>(new Set());
  const [allError, setAllError] = useState<{ message: string; itemId?: number } | null>(null);
  const [refreshError, setRefreshError] = useState<string | null>(null);

  useEffect(() => client.getQueryCache().subscribe((event) => {
    const recovered = itemRecovery.current.observe(event);
    if (recovered.length > 0) {
      setGone((old) => {
        if (!recovered.some((id) => old.has(id))) return old;
        const next = new Set(old); recovered.forEach((id) => next.delete(id)); return next;
      });
      setErrors((old) => {
        const next = { ...old }; recovered.forEach((id) => { delete next[id]; }); return next;
      });
      setAllError((old) => old?.itemId !== undefined && recovered.includes(old.itemId) ? null : old);
    }
    if (event.type === "updated" && event.action.type === "success"
      && event.query.queryKey[0] === notificationKeys.all[0] && notificationQueriesRecovered(client)) {
      setRefreshError(null);
    }
  }), [client]);

  const refresh = async (afterSave = false) => {
    if (!current()) return;
    setRefreshError(null);
    if (!afterSave) setAllError(null);
    try { await refreshNotifications(client); }
    catch (error) {
      if (current() && !notificationQueriesRecovered(client)) {
        setRefreshError(`${afterSave ? "Đã lưu thay đổi nhưng chưa tải lại được dữ liệu." : "Không tải lại được dữ liệu."} ${errorMessage(error)}`);
      }
    }
  };
  const clearItemError = (id: number) => {
    itemRecovery.current.clear(id);
    setErrors((old) => { const next = { ...old }; delete next[id]; return next; });
  };
  const markRead = async (item: AppNotification): Promise<boolean> => {
    if (!current() || gone.has(item.id) || allLock.current || locks.current.has(item.id)) return false;
    if (item.isRead) { clearItemError(item.id); return true; }
    locks.current.add(item.id);
    setPending(new Set(locks.current));
    clearItemError(item.id);
    setAllError(null);
    try {
      const saved = await markNotificationRead(item.id);
      if (!current()) return false;
      client.setQueriesData<Page<AppNotification>>({ queryKey: notificationKeys.lists }, (old) => applyReadResponse(old, saved));
      // Mở đích ngay sau PATCH; GET nền chậm/lỗi không giữ người dùng ở bảng.
      void refresh(true);
      return current();
    } catch (error) {
      if (!current() || (error instanceof DOMException && error.name === "AbortError")) return false;
      const notFound = error instanceof ApiError && error.status === 404;
      const canOpen = error instanceof ApiError && (error.status === 0 || error.status >= 500);
      if (notFound || canOpen) itemRecovery.current.record(item.id, notFound ? "unavailable" : "read");
      else itemRecovery.current.clear(item.id);
      setErrors((old) => ({ ...old, [item.id]: { message: errorMessage(error), canOpen } }));
      if (notFound) {
        setAllError({ message: "Thông báo không còn tồn tại hoặc bạn không thể truy cập. Danh sách đang được đồng bộ lại.", itemId: item.id });
        setGone((old) => new Set([...old, item.id]));
        void refreshNotifications(client).catch(() => {});
      }
      return false;
    } finally {
      locks.current.delete(item.id);
      if (current()) setPending(new Set(locks.current));
    }
  };
  const markAll = async () => {
    if (!current() || allLock.current || locks.current.size > 0) return;
    allLock.current = true;
    setAllPending(true);
    setAllError(null);
    try {
      const result = await markAllNotificationsRead();
      if (!current()) return;
      if (!Number.isSafeInteger(result.updatedCount) || result.updatedCount < 0) {
        throw new ApiError(500, "Phản hồi đánh dấu tất cả không hợp lệ.");
      }
      // Không lấy tổng cũ trừ updatedCount: có thể có thông báo mới đến đồng thời.
      await refresh(true);
    } catch (error) {
      if (current()) setAllError({ message: errorMessage(error) });
    } finally {
      allLock.current = false;
      if (current()) setAllPending(false);
    }
  };
  const reportError = (id: number, message: string) => {
    itemRecovery.current.clear(id);
    setErrors((old) => ({ ...old, [id]: { message, canOpen: false } }));
  };
  return { pending, allPending, errors, gone, allError: allError?.message ?? null, refreshError, markRead, markAll, refresh, clearItemError, reportError };
}

"use client";

import { Bell } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { NotificationPanel } from "@/features/notifications/components/notification-panel";
import { isPositiveId, notificationTarget } from "@/features/notifications/format";
import { useNotificationList, useUnreadCount } from "@/features/notifications/hooks";
import { useNotificationsRealtime } from "@/features/notifications/realtime";
import type { AppNotification, ReadFilter } from "@/features/notifications/types";
import { useNotificationActions } from "@/features/notifications/use-notification-actions";
import { errorMessage } from "@/lib/form-errors";
import { getAccessToken, getSessionVersion } from "@/lib/session";

export function NotificationsBell() {
  const enabled = Boolean(getAccessToken());
  const router = useRouter();
  const pathname = usePathname();
  const [lastPath, setLastPath] = useState(pathname);
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState<ReadFilter>("all");
  const [page, setPage] = useState(0);
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const navigation = useRef(0);
  const opening = useRef(new Set<number>());
  const id = useId();
  const list = useNotificationList(enabled && open, filter, page);
  const unread = useUnreadCount(enabled);
  const realtimeMessage = useNotificationsRealtime(enabled);
  const actions = useNotificationActions();
  const close = useCallback(() => { navigation.current++; setOpen(false); }, []);
  if (lastPath !== pathname) { setLastPath(pathname); setOpen(false); }
  if (list.isSuccess && list.data.page === page && page > Math.max(0, list.data.totalPages - 1)) {
    setPage(Math.max(0, list.data.totalPages - 1));
  }

  useEffect(() => {
    if (!open) return;
    const trigger = button.current;
    panel.current?.focus();
    const pointer = (event: PointerEvent) => {
      if (event.target instanceof Node && !panel.current?.contains(event.target) && !button.current?.contains(event.target)) close();
    };
    const key = (event: KeyboardEvent) => { if (event.key === "Escape") { event.preventDefault(); close(); } };
    document.addEventListener("pointerdown", pointer);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", pointer);
      document.removeEventListener("keydown", key);
      if (trigger?.isConnected) trigger.focus();
    };
  }, [open, close]);

  const openItem = async (item: AppNotification, skipRead = false) => {
    if (opening.current.has(item.id)) return;
    const version = getSessionVersion();
    const intent = ++navigation.current;
    const sourcePath = window.location.pathname;
    const target = notificationTarget(item);
    if (!target || !isPositiveId(item.id)) {
      actions.reportError(item.id, "Không thể mở nội dung vì loại đích hoặc ID không hợp lệ.");
      return;
    }
    if (actions.gone.has(item.id)) return;
    opening.current.add(item.id);
    try {
      if (!skipRead && !(await actions.markRead(item))) return;
      if (version !== getSessionVersion() || intent !== navigation.current || sourcePath !== window.location.pathname) return;
      // Kể cả đang ở đúng URL: đóng bảng ngay khi thao tác mở đích hoàn tất.
      close();
      router.push(target);
    } finally {
      opening.current.delete(item.id);
    }
  };
  const count = unread.data?.totalItems;
  const fetching = list.isFetching || unread.isFetching;
  const knownEmpty = unread.isSuccess && !unread.isStale && count === 0;
  const error = actions.refreshError ?? actions.allError
    ?? (list.isError ? errorMessage(list.error) : unread.isError ? `Không tải được số chưa đọc. ${errorMessage(unread.error)}` : null);

  return (
    <>
      <button ref={button} type="button" aria-label={count === undefined ? "Thông báo" : `Thông báo, ${count} chưa đọc`}
        aria-expanded={open} aria-controls={open ? id : undefined} aria-haspopup="dialog"
        onClick={() => { if (open) close(); else setOpen(true); }}
        className="relative rounded-md p-2 text-secondary-text hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container">
        <Bell className="size-5" aria-hidden="true" />
        {count !== undefined && count > 0 ? <span aria-hidden="true" className="absolute -right-1 -top-1 rounded-md border border-surface bg-primary-container px-1 text-label-sm text-on-primary">{count > 99 ? "99+" : count}</span> : null}
      </button>
      {open ? <NotificationPanel id={id} panelRef={panel} data={list.data} loading={list.isPending}
        fetching={fetching} error={error} realtimeMessage={realtimeMessage} filter={filter}
        allDisabled={!enabled || actions.allPending || actions.pending.size > 0 || knownEmpty}
        allPending={actions.allPending} pending={actions.pending} gone={actions.gone} errors={actions.errors}
        onClose={close} onRefresh={() => { void actions.refresh(); }}
        onFilter={(next) => { setFilter(next); setPage(0); }} onPage={setPage}
        onMarkAll={() => { void actions.markAll(); }} onOpen={(item, skip) => { void openItem(item, skip); }} /> : null}
    </>
  );
}

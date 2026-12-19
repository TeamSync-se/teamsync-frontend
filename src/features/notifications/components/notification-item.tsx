import { Button } from "@/components/ui/button";
import { notificationTime } from "@/features/notifications/format";
import type { AppNotification, NotificationItemError } from "@/features/notifications/types";

type NotificationItemProps = {
  item: AppNotification;
  pending: boolean;
  gone: boolean;
  error?: NotificationItemError;
  onOpen: (item: AppNotification, skipRead?: boolean) => void;
};

export function NotificationItem({ item, pending, gone, error, onOpen }: NotificationItemProps) {
  return (
    <li className={`border-b border-border p-4 last:border-0 ${item.isRead ? "bg-surface" : "bg-primary-subtle/40"}`}>
      <button type="button" onClick={() => onOpen(item)} disabled={pending || gone}
        aria-label={`Mở thông báo: ${item.content}`}
        className="block w-full min-w-0 rounded-md text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container disabled:cursor-wait disabled:opacity-60">
        <span className={`mb-1 block text-label-sm ${item.isRead ? "text-secondary-text" : "font-semibold text-primary-container"}`}>
          {item.isRead ? "Đã đọc" : "Chưa đọc"}{pending ? " · Đang xử lý…" : ""}
        </span>
        <span className={`block whitespace-pre-wrap break-words text-body-md [overflow-wrap:anywhere] ${item.isRead ? "text-primary-text" : "font-medium text-primary-text"}`}>
          {item.content}
        </span>
        <time dateTime={item.createdAt} className="mt-2 block text-label-sm text-secondary-text">
          {notificationTime(item.createdAt)}
        </time>
      </button>
      {error ? (
        <div className="mt-3 space-y-2">
          <p role="alert" className="break-words text-body-md text-error">{error.message}</p>
          {!gone && error.canOpen ? <div className="flex flex-wrap gap-2">
            <Button variant="secondary" disabled={pending} onClick={() => onOpen(item)}>Thử lại</Button>
            <Button variant="secondary" disabled={pending} onClick={() => onOpen(item, true)}>Mở nội dung</Button>
          </div> : null}
        </div>
      ) : null}
    </li>
  );
}

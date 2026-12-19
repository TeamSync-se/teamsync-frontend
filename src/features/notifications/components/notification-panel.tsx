import { RefreshCw, X } from "lucide-react";
import type { Ref } from "react";
import { Button } from "@/components/ui/button";
import { NotificationItem } from "@/features/notifications/components/notification-item";
import { NotificationPagination } from "@/features/notifications/components/notification-pagination";
import type { AppNotification, NotificationItemError, ReadFilter } from "@/features/notifications/types";
import type { Page } from "@/lib/api-types";

type NotificationPanelProps = {
  id: string;
  panelRef: Ref<HTMLDivElement>;
  data?: Page<AppNotification>;
  loading: boolean;
  fetching: boolean;
  error: string | null;
  realtimeMessage: string | null;
  filter: ReadFilter;
  allDisabled: boolean;
  allPending: boolean;
  pending: ReadonlySet<number>;
  gone: ReadonlySet<number>;
  errors: Record<number, NotificationItemError>;
  onClose: () => void;
  onRefresh: () => void;
  onFilter: (filter: ReadFilter) => void;
  onPage: (page: number) => void;
  onMarkAll: () => void;
  onOpen: (item: AppNotification, skipRead?: boolean) => void;
};

const FILTERS: { value: ReadFilter; label: string }[] = [
  { value: "all", label: "Tất cả" }, { value: "unread", label: "Chưa đọc" }, { value: "read", label: "Đã đọc" },
];

export function NotificationPanel({ panelRef, ...props }: NotificationPanelProps) {
  return (
    <div ref={panelRef} id={props.id} role="dialog" aria-modal="false"
      aria-labelledby={`${props.id}-title`} tabIndex={-1}
      className="fixed right-4 top-16 z-50 flex max-h-[calc(100dvh-80px)] w-[420px] max-w-[calc(100vw-32px)] flex-col overflow-hidden rounded-lg border border-border bg-surface text-primary-text">
      <div className="shrink-0 space-y-3 border-b border-border p-4">
        <div className="flex items-center justify-between gap-2">
          <h2 id={`${props.id}-title`} className="text-headline-sm">Thông báo</h2>
          <div className="flex gap-1">
            <Button variant="secondary" aria-label="Tải lại thông báo" title="Tải lại thông báo" disabled={props.fetching}
              onClick={props.onRefresh} className="w-10 px-0"><RefreshCw className="size-4" aria-hidden="true" /></Button>
            <Button variant="secondary" aria-label="Đóng thông báo" onClick={props.onClose} className="w-10 px-0"><X className="size-4" aria-hidden="true" /></Button>
          </div>
        </div>
        <div role="group" aria-label="Lọc trạng thái thông báo" className="flex flex-wrap gap-2">
          {FILTERS.map((filter) => <Button key={filter.value} variant={props.filter === filter.value ? "primary" : "secondary"}
            aria-pressed={props.filter === filter.value} onClick={() => props.onFilter(filter.value)} className="px-3">{filter.label}</Button>)}
        </div>
        <Button variant="secondary" disabled={props.allDisabled} onClick={props.onMarkAll} className="h-auto min-h-10 w-full whitespace-normal py-2">
          {props.allPending ? "Đang đánh dấu…" : "Đánh dấu tất cả đã đọc"}
        </Button>
      </div>
      <div className="min-h-0 overflow-y-auto overscroll-contain">
        {props.realtimeMessage ? <p role="status" className="border-b border-border p-3 text-body-md text-secondary-text">{props.realtimeMessage}</p> : null}
        {props.error ? <div role="alert" className="space-y-2 border-b border-border p-3 text-body-md text-error">
          <p className="break-words">{props.error}</p>
          <Button variant="secondary" disabled={props.fetching} onClick={props.onRefresh}>Thử tải lại</Button>
        </div> : null}
        {props.loading ? <p role="status" className="p-6 text-center text-body-md text-secondary-text">Đang tải thông báo…</p>
          : props.data?.items.length === 0 ? <p className="p-6 text-center text-body-md text-secondary-text">
            {props.filter === "unread" ? "Bạn không có thông báo chưa đọc." : props.filter === "read" ? "Bạn chưa có thông báo đã đọc." : "Bạn chưa có thông báo nào."}
          </p> : <ul aria-label="Danh sách thông báo">
            {props.data?.items.map((item) => <NotificationItem key={item.id} item={item}
              pending={props.allPending || props.pending.has(item.id)} gone={props.gone.has(item.id)}
              error={props.errors[item.id]} onOpen={props.onOpen} />)}
          </ul>}
      </div>
      {props.data ? <NotificationPagination page={props.data.page} totalPages={props.data.totalPages}
        totalItems={props.data.totalItems} pending={props.fetching} onPage={props.onPage} /> : null}
    </div>
  );
}

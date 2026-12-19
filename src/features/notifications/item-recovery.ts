import type { QueryCacheNotifyEvent } from "@tanstack/react-query";
import { notificationKeys } from "@/features/notifications/queries";
import type { AppNotification } from "@/features/notifications/types";
import type { Page } from "@/lib/api-types";

type Failure = { after: number; kind: "unavailable" | "read" };

/** Chỉ phản hồi GET bắt đầu sau lỗi mới được xác nhận mục đã hồi phục. */
export class NotificationItemRecovery {
  private sequence = 0;
  private requests = new Map<string, number>();
  private failures = new Map<number, Failure>();

  record(id: number, kind: Failure["kind"]) {
    this.failures.set(id, { after: this.sequence, kind });
  }

  clear(id: number) {
    this.failures.delete(id);
  }

  observe(event: QueryCacheNotifyEvent): number[] {
    const { query } = event;
    if (query.queryKey[0] !== notificationKeys.lists[0] || query.queryKey[1] !== notificationKeys.lists[1]) return [];
    if (event.type === "removed") {
      this.requests.delete(query.queryHash);
      return [];
    }
    if (event.type !== "updated") return [];
    if (event.action.type === "fetch") {
      this.requests.set(query.queryHash, ++this.sequence);
      return [];
    }
    // setQueryData (manual) có thể chỉ chứa cache cũ hoặc response PATCH.
    if (event.action.type !== "success" || event.action.manual) return [];
    const started = this.requests.get(query.queryHash);
    this.requests.delete(query.queryHash);
    if (started === undefined) return [];
    const page = query.state.data as Page<AppNotification> | undefined;
    const recovered: number[] = [];
    for (const item of page?.items ?? []) {
      const failure = this.failures.get(item.id);
      if (!failure || started <= failure.after) continue;
      if (failure.kind === "read" && !item.isRead) continue;
      this.failures.delete(item.id);
      recovered.push(item.id);
    }
    return recovered;
  }
}

"use client";

import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { isNotification } from "@/features/notifications/format";
import { refreshNotifications } from "@/features/notifications/queries";
import { useStompClient } from "@/lib/realtime";

export function useNotificationsRealtime(enabled: boolean) {
  const client = useStompClient();
  const queries = useQueryClient();
  const [message, setMessage] = useState<string | null>(null);
  useEffect(() => {
    if (!enabled) return;
    let disposed = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const seen = new Set<number>();
    const refresh = () => {
      if (!disposed) void refreshNotifications(queries).catch(() => {});
    };
    const unsubscribe = client.subscribe("/user/queue/notifications", {
      onMessage: (raw) => {
        if (!isNotification(raw) || seen.has(raw.id)) return;
        seen.add(raw.id);
        if (seen.size > 500) seen.delete(seen.values().next().value!);
        // REST là nguồn thật: không tăng đếm cục bộ hoặc ghi đè isRead bằng sự kiện đến muộn.
        clearTimeout(timer);
        timer = setTimeout(refresh, 80);
      },
      onConnect: refresh,
      onStatus: (status) => setMessage(status === "reconnecting"
        ? "Đang nối lại thông báo thời gian thực. Bạn vẫn có thể tải lại danh sách." : null),
      onNotFound: () => setMessage("Không đăng ký được thông báo thời gian thực. Bạn vẫn có thể tải lại danh sách."),
    });
    return () => { disposed = true; clearTimeout(timer); unsubscribe(); };
  }, [client, queries, enabled]);
  return message;
}

"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Client, type StompSubscription } from "@stomp/stompjs";
import { type InfiniteData, useQueryClient } from "@tanstack/react-query";
import { ApiError, redirectToLogin } from "@/lib/api-client";
import type { Page } from "@/lib/api-types";
import { getApiUrl } from "@/lib/env";
import { getAccessToken } from "@/lib/session";
import { getMessages } from "@/features/chat/api";
import {
  chatMessagesKey,
  mergeFirstMessagesPage,
  prependMessage,
} from "@/features/chat/hooks";
import type { Message } from "@/features/chat/types";

export type RealtimeStatus = "connecting" | "connected" | "reconnecting";

type UseChatRealtimeOptions = {
  onGroupGone: () => void;
};

type UseGroupStompSyncOptions<T extends { id: number }> = {
  destination: string;
  queryKey: readonly unknown[];
  parseFrame: (raw: unknown) => T | null;
  fetchFirstPage: (signal: AbortSignal) => Promise<Page<T>>;
  mergeFirstPage: (
    old: InfiniteData<Page<T>>,
    latestPage: Page<T>,
  ) => InfiniteData<Page<T>>;
  prependItem: (old: InfiniteData<Page<T>>, item: T) => InfiniteData<Page<T>>;
  onNotFound: () => void;
};

const RECONNECT_DELAY_MS = 5000;
const HEARTBEAT_MS = 10000;

/**
 * Dựng địa chỉ WebSocket `/ws` từ `NEXT_PUBLIC_API_URL` (`http` → `ws`, `https` → `wss`).
 */
export function getStompBrokerUrl(): string {
  const url = new URL(getApiUrl());
  url.protocol = url.protocol === "https:" ? "wss:" : "ws:";
  url.pathname = `${url.pathname.replace(/\/+$/, "")}/ws`;
  return url.toString();
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isMessage(value: unknown): value is Message {
  if (!isRecord(value)) return false;
  if (
    typeof value.id !== "number" ||
    typeof value.groupId !== "number" ||
    typeof value.content !== "string" ||
    typeof value.createdAt !== "string"
  ) {
    return false;
  }
  if (!isRecord(value.sender)) return false;
  return (
    typeof value.sender.id === "number" &&
    typeof value.sender.fullName === "string"
  );
}

/**
 * Lõi kết nối STOMP tới `/ws`, đăng ký kênh nhóm, xử lý lỗi và đồng bộ lại trang 0 khi nối lại.
 */
export function useGroupStompSync<T extends { id: number }>({
  destination,
  queryKey,
  parseFrame,
  fetchFirstPage,
  mergeFirstPage,
  prependItem,
  onNotFound,
}: UseGroupStompSyncOptions<T>): { status: RealtimeStatus; errorMessage: string | null } {
  const [status, setStatus] = useState<RealtimeStatus>("connecting");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const parseFrameRef = useRef(parseFrame);
  const fetchFirstPageRef = useRef(fetchFirstPage);
  const mergeFirstPageRef = useRef(mergeFirstPage);
  const prependItemRef = useRef(prependItem);
  const onNotFoundRef = useRef(onNotFound);

  useEffect(() => {
    parseFrameRef.current = parseFrame;
    fetchFirstPageRef.current = fetchFirstPage;
    mergeFirstPageRef.current = mergeFirstPage;
    prependItemRef.current = prependItem;
    onNotFoundRef.current = onNotFound;
  }, [parseFrame, fetchFirstPage, mergeFirstPage, prependItem, onNotFound]);

  useEffect(() => {
    const initialToken = getAccessToken();
    if (!initialToken) {
      redirectToLogin();
      return;
    }

    let isDisposed = false;
    let shouldReconnect = true;
    let subscription: StompSubscription | null = null;
    let syncAbortController: AbortController | null = null;
    const pendingItems = new Map<number, T>();

    function flushPendingItems() {
      if (isDisposed || !shouldReconnect || pendingItems.size === 0) return;
      queryClient.setQueryData<InfiniteData<Page<T>>>(queryKey, (old) => {
        if (!old) return old;
        let updated = old;
        for (const item of [...pendingItems.values()].sort((a, b) => a.id - b.id)) {
          updated = prependItemRef.current(updated, item);
        }
        pendingItems.clear();
        return updated;
      });
    }

    const client = new Client({
      brokerURL: getStompBrokerUrl(),
      reconnectDelay: RECONNECT_DELAY_MS,
      heartbeatIncoming: HEARTBEAT_MS,
      heartbeatOutgoing: HEARTBEAT_MS,
      connectHeaders: {
        Authorization: `Bearer ${initialToken}`,
      },
      beforeConnect: () => {
        const latestToken = getAccessToken();
        if (!latestToken) {
          shouldReconnect = false;
          void client.deactivate();
          redirectToLogin();
          return;
        }
        client.connectHeaders = {
          Authorization: `Bearer ${latestToken}`,
        };
      },
      onConnect: () => {
        if (isDisposed || !shouldReconnect) return;
        setStatus("connected");
        setErrorMessage(null);

        subscription?.unsubscribe();
        subscription = client.subscribe(destination, (frame) => {
          if (isDisposed || !shouldReconnect) return;
          let parsed: unknown;
          try {
            parsed = JSON.parse(frame.body);
          } catch {
            return;
          }
          const item = parseFrameRef.current(parsed);
          if (!item) return;
          pendingItems.set(item.id, item);
          // Hủy GET đang chạy trước khi ghi cache, tránh ghi đè mất tin STOMP.
          if (queryClient.getQueryData(queryKey)) {
            void queryClient.cancelQueries({ queryKey }).then(flushPendingItems);
          }
        });

        // Đồng bộ trang 0 sau mọi lần kết nối (kể cả lần đầu): tin phát ra
        // trước lúc SUBSCRIBE (sau khi tải lịch sử hoặc lúc mất kết nối) không
        // được broker giữ lại. Giữ tin STOMP trong lúc chưa có cache để gộp sau.
        syncAbortController?.abort();
        const controller = new AbortController();
        syncAbortController = controller;
        void fetchFirstPageRef
          .current(controller.signal)
          .then(async (latestPage) => {
            if (isDisposed || controller.signal.aborted || !shouldReconnect) return;
            await queryClient.cancelQueries({ queryKey });
            if (isDisposed || controller.signal.aborted || !shouldReconnect) return;
            queryClient.setQueryData<InfiniteData<Page<T>>>(queryKey, (old) =>
              old
                ? mergeFirstPageRef.current(old, latestPage)
                : { pages: [latestPage], pageParams: [0] },
            );
            flushPendingItems();
          })
          .catch((err: unknown) => {
            if (isDisposed || controller.signal.aborted || !shouldReconnect) return;
            if (err instanceof ApiError && err.status === 404) {
              shouldReconnect = false;
              void client.deactivate();
              onNotFoundRef.current();
              return;
            }
            // Nếu GET đồng bộ thất bại, dùng luồng tải lịch sử để hiện lỗi/thử lại.
            void queryClient.invalidateQueries({ queryKey }).then(flushPendingItems);
          });
      },
      onStompError: (frame) => {
        if (isDisposed) return;
        const code = frame.headers["message"];
        if (code === "UNAUTHORIZED") {
          shouldReconnect = false;
          void client.deactivate();
          redirectToLogin();
          return;
        }
        if (code === "NOT_FOUND") {
          shouldReconnect = false;
          void client.deactivate();
          onNotFoundRef.current();
          return;
        }
        if (code === "INTERNAL_ERROR" || code === "BAD_REQUEST") {
          setErrorMessage(
            frame.body.trim() ||
              (code === "INTERNAL_ERROR"
                ? "Máy chủ đang gặp sự cố."
                : "Yêu cầu kết nối không hợp lệ."),
          );
          setStatus("reconnecting");
        }
      },
      onWebSocketClose: () => {
        subscription = null;
        syncAbortController?.abort();
        if (isDisposed || !shouldReconnect) return;
        setStatus("reconnecting");
      },
    });

    client.activate();

    return () => {
      isDisposed = true;
      shouldReconnect = false;
      syncAbortController?.abort();
      try {
        if (client.connected) subscription?.unsubscribe();
      } finally {
        void client.deactivate();
      }
    };
  }, [destination, queryKey, queryClient]);

  return { status, errorMessage };
}

/**
 * Kết nối STOMP tới `/ws` và đăng ký `/topic/groups/{groupId}/messages`.
 * Tự động đồng bộ lại trang 0 sau khi kết nối lại thành công.
 */
export function useChatRealtime(
  groupId: string,
  { onGroupGone }: UseChatRealtimeOptions,
): { status: RealtimeStatus; errorMessage: string | null } {
  const queryKey = useMemo(() => chatMessagesKey(groupId), [groupId]);
  const parseFrame = useCallback(
    (raw: unknown): Message | null => (isMessage(raw) ? raw : null),
    [],
  );
  const fetchFirstPage = useCallback(
    (signal: AbortSignal) => getMessages(groupId, 0, signal),
    [groupId],
  );

  return useGroupStompSync({
    destination: `/topic/groups/${groupId}/messages`,
    queryKey,
    parseFrame,
    fetchFirstPage,
    mergeFirstPage: mergeFirstMessagesPage,
    prependItem: prependMessage,
    onNotFound: onGroupGone,
  });
}

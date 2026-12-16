"use client";

import { useEffect, useRef, useState } from "react";
import { Client, type StompSubscription } from "@stomp/stompjs";
import { type InfiniteData, useQueryClient } from "@tanstack/react-query";
import { ApiError, redirectToLogin } from "@/lib/api-client";
import type { Page } from "@/lib/api-types";
import { getApiUrl } from "@/lib/env";
import { getAccessToken } from "@/lib/session";
import { getMessages } from "./api";
import {
  chatMessagesKey,
  mergeFirstMessagesPage,
  prependMessage,
} from "./hooks";
import type { Message } from "./types";

export type RealtimeStatus = "connecting" | "connected" | "reconnecting";

type UseChatRealtimeOptions = {
  onGroupGone: () => void;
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

function isRecord(value: unknown): value is Record<string, unknown> {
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
 * Kết nối STOMP tới `/ws` và đăng ký `/topic/groups/{groupId}/messages`.
 * Tự động đồng bộ lại trang 0 sau khi kết nối lại thành công.
 */
export function useChatRealtime(
  groupId: string,
  { onGroupGone }: UseChatRealtimeOptions,
): RealtimeStatus {
  const [status, setStatus] = useState<RealtimeStatus>("connecting");
  const queryClient = useQueryClient();
  const onGroupGoneRef = useRef(onGroupGone);

  useEffect(() => {
    onGroupGoneRef.current = onGroupGone;
  }, [onGroupGone]);

  useEffect(() => {
    const initialToken = getAccessToken();
    if (!initialToken) return;

    let isDisposed = false;
    let shouldReconnect = true;
    let subscription: StompSubscription | null = null;
    let syncAbortController: AbortController | null = null;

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
          return;
        }
        client.connectHeaders = {
          Authorization: `Bearer ${latestToken}`,
        };
      },
      onConnect: () => {
        if (isDisposed) return;
        setStatus("connected");

        subscription?.unsubscribe();
        subscription = client.subscribe(
          `/topic/groups/${groupId}/messages`,
          (frame) => {
            if (isDisposed) return;
            let parsed: unknown;
            try {
              parsed = JSON.parse(frame.body);
            } catch {
              return;
            }
            if (!isMessage(parsed)) return;

            queryClient.setQueryData<InfiniteData<Page<Message>>>(
              chatMessagesKey(groupId),
              (old) => (old ? prependMessage(old, parsed) : old),
            );
          },
        );

        // Đồng bộ trang 0 sau mọi lần kết nối (kể cả lần đầu): tin phát ra
        // trước lúc SUBSCRIBE (sau khi tải lịch sử hoặc lúc mất kết nối) không
        // được broker giữ lại. Chưa có cache thì bỏ qua, lần tải đầu sẽ lo.
        if (queryClient.getQueryData(chatMessagesKey(groupId))) {
          syncAbortController?.abort();
          syncAbortController = new AbortController();
          void getMessages(groupId, 0, syncAbortController.signal)
            .then((latestPage) => {
              if (isDisposed) return;
              queryClient.setQueryData<InfiniteData<Page<Message>>>(
                chatMessagesKey(groupId),
                (old) => (old ? mergeFirstMessagesPage(old, latestPage) : old),
              );
            })
            .catch((err) => {
              if (isDisposed) return;
              if (err instanceof ApiError && err.status === 404) {
                shouldReconnect = false;
                void client.deactivate();
                onGroupGoneRef.current();
              }
            });
        }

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
          onGroupGoneRef.current();
        }
      },
      onWebSocketClose: () => {
        if (isDisposed || !shouldReconnect) return;
        setStatus("reconnecting");
      },
    });

    client.activate();

    return () => {
      isDisposed = true;
      shouldReconnect = false;
      syncAbortController?.abort();
      subscription?.unsubscribe();
      void client.deactivate();
    };
  }, [groupId, queryClient]);

  return status;
}

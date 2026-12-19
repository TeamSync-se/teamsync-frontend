"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { type InfiniteData, useQueryClient } from "@tanstack/react-query";
import { ApiError } from "@/lib/api-client";
import type { Page } from "@/lib/api-types";
import { useStompClient } from "@/lib/realtime";
import type { RealtimeStatus } from "@/lib/stomp-client";
import { getMessages } from "@/features/chat/api";
import {
  chatMessagesKey,
  mergeFirstMessagesPage,
  prependMessage,
} from "@/features/chat/hooks";
import type { Message } from "@/features/chat/types";

export type { RealtimeStatus } from "@/lib/stomp-client";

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
  const transport = useStompClient();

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
    let disposed = false;
    let active = true;
    let syncController: AbortController | null = null;
    let unsubscribe = () => {};
    const pending = new Map<number, T>();
    const flush = () => {
      if (disposed || !active || pending.size === 0) return;
      queryClient.setQueryData<InfiniteData<Page<T>>>(queryKey, (old) => {
        if (!old) return old;
        let updated = old;
        for (const item of [...pending.values()].sort((x, y) => x.id - y.id)) {
          updated = prependItemRef.current(updated, item);
        }
        pending.clear();
        return updated;
      });
    };
    unsubscribe = transport.subscribe(destination, {
      onMessage: (raw) => {
        if (disposed || !active) return;
        const item = parseFrameRef.current(raw);
        if (!item) return;
        pending.set(item.id, item);
        if (queryClient.getQueryData(queryKey)) {
          void queryClient.cancelQueries({ queryKey }).then(flush);
        }
      },
      onStatus: (next, message) => {
        if (disposed || !active) return;
        if (next !== "connected") syncController?.abort();
        setStatus(next);
        setErrorMessage(message);
      },
      onNotFound: () => {
        if (disposed || !active) return;
        active = false;
        syncController?.abort();
        onNotFoundRef.current();
      },
      onConnect: () => {
        if (disposed || !active) return;
        syncController?.abort();
        const controller = new AbortController();
        syncController = controller;
        // Tải bù sau mọi lần kết nối; giữ các tin STOMP đến trong lúc GET chưa xong.
        void fetchFirstPageRef.current(controller.signal).then(async (latest) => {
          if (disposed || !active || controller.signal.aborted) return;
          await queryClient.cancelQueries({ queryKey });
          if (disposed || !active || controller.signal.aborted) return;
          queryClient.setQueryData<InfiniteData<Page<T>>>(queryKey, (old) =>
            old ? mergeFirstPageRef.current(old, latest) : { pages: [latest], pageParams: [0] },
          );
          flush();
        }).catch((error: unknown) => {
          if (disposed || !active || controller.signal.aborted) return;
          if (error instanceof ApiError && error.status === 404) {
            active = false;
            unsubscribe();
            onNotFoundRef.current();
            return;
          }
          void queryClient.invalidateQueries({ queryKey }).then(flush);
        });
      },
    });
    return () => {
      disposed = true;
      active = false;
      syncController?.abort();
      unsubscribe();
    };
  }, [destination, queryKey, queryClient, transport]);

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

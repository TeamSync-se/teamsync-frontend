"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { errorMessage } from "@/lib/form-errors";
import { formatDateSeparator, getVietnamDateKey } from "../format";
import type { Message } from "../types";
import { MessageItem } from "./message-item";

const NEAR_BOTTOM_THRESHOLD_PX = 80;

function isNearBottom(el: HTMLElement): boolean {
  return el.scrollHeight - el.scrollTop - el.clientHeight <= NEAR_BOTTOM_THRESHOLD_PX;
}

type MessageListProps = {
  messages: readonly Message[];
  currentUserId: number;
  isLoading: boolean;
  isError: boolean;
  error: Error | null;
  isRetrying: boolean;
  onRetry: () => void;
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  isFetchNextPageError: boolean;
  fetchNextPageError: Error | null;
  onLoadMore: () => void;
  scrollToBottomSignal: number;
};

export function MessageList({
  messages,
  currentUserId,
  isLoading,
  isError,
  error,
  isRetrying,
  onRetry,
  hasNextPage,
  isFetchingNextPage,
  isFetchNextPageError,
  fetchNextPageError,
  onLoadMore,
  scrollToBottomSignal,
}: MessageListProps) {
  const [showNewMessageButton, setShowNewMessageButton] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const didInitialScrollRef = useRef(false);
  const wasNearBottomRef = useRef(true);
  const lastScrollSignalRef = useRef(scrollToBottomSignal);
  const prevScrollRef = useRef<{ scrollHeight: number; scrollTop: number } | null>(null);
  const prevMessageCountRef = useRef(0);
  const prevLastMessageIdRef = useRef<number | null>(null);

  useLayoutEffect(() => {
    const el = listRef.current;
    if (!el) return;

    const lastMessage = messages[messages.length - 1];
    const lastMessageId = lastMessage?.id ?? null;

    if (!isLoading && messages.length > 0 && !didInitialScrollRef.current) {
      el.scrollTop = el.scrollHeight;
      didInitialScrollRef.current = true;
      wasNearBottomRef.current = true;
      prevMessageCountRef.current = messages.length;
      prevLastMessageIdRef.current = lastMessageId;
      return;
    }

    if (prevScrollRef.current !== null && !isFetchingNextPage) {
      const { scrollHeight, scrollTop } = prevScrollRef.current;
      el.scrollTop = scrollTop + (el.scrollHeight - scrollHeight);
      prevScrollRef.current = null;
      wasNearBottomRef.current = isNearBottom(el);
    }

    if (scrollToBottomSignal !== lastScrollSignalRef.current) {
      lastScrollSignalRef.current = scrollToBottomSignal;
      el.scrollTop = el.scrollHeight;
      wasNearBottomRef.current = true;
      setShowNewMessageButton(false);
    } else if (
      didInitialScrollRef.current &&
      messages.length > prevMessageCountRef.current &&
      lastMessage &&
      lastMessage.id !== prevLastMessageIdRef.current &&
      lastMessage.sender.id !== currentUserId
    ) {
      if (wasNearBottomRef.current) {
        el.scrollTop = el.scrollHeight;
        wasNearBottomRef.current = true;
      } else {
        setShowNewMessageButton(true);
      }
    }

    prevMessageCountRef.current = messages.length;
    prevLastMessageIdRef.current = lastMessageId;
  }, [currentUserId, isLoading, isFetchingNextPage, messages, scrollToBottomSignal]);

  function triggerLoadMore() {
    const el = listRef.current;
    if (el) {
      prevScrollRef.current = { scrollHeight: el.scrollHeight, scrollTop: el.scrollTop };
    }
    onLoadMore();
  }

  function handleScroll() {
    const el = listRef.current;
    if (!el) return;
    const nearBottom = isNearBottom(el);
    wasNearBottomRef.current = nearBottom;
    if (nearBottom && showNewMessageButton) {
      setShowNewMessageButton(false);
    }
    // Người dùng cuộn tiếp trong lúc tải: giữ theo vị trí mới nhất.
    if (prevScrollRef.current) prevScrollRef.current.scrollTop = el.scrollTop;
    if (el.scrollTop <= 24 && hasNextPage && !isFetchingNextPage && !isFetchNextPageError) {
      triggerLoadMore();
    }
  }

  function handleScrollToLatest() {
    const el = listRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
    wasNearBottomRef.current = true;
    setShowNewMessageButton(false);
  }

  if (isLoading) {
    return (
      <div
        role="status"
        aria-label="Đang tải tin nhắn"
        className="flex flex-1 flex-col gap-4 overflow-y-auto p-4 md:p-5"
      >
        <div className="h-14 w-3/4 animate-pulse rounded-lg bg-surface-container-low" />
        <div className="ml-auto h-14 w-2/3 animate-pulse rounded-lg bg-surface-container-low" />
        <div className="h-16 w-4/5 animate-pulse rounded-lg bg-surface-container-low" />
      </div>
    );
  }

  if (isError && messages.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3 p-4 text-center">
        <p role="alert" className="text-body-md text-error">
          {errorMessage(error)}
        </p>
        <Button variant="secondary" onClick={onRetry} disabled={isRetrying}>
          {isRetrying ? "Đang thử lại..." : "Thử lại"}
        </Button>
      </div>
    );
  }

  if (messages.length === 0) {
    return (
      <div className="flex flex-1 items-center justify-center p-4 text-center">
        <p className="text-body-md text-secondary-text">Nhóm chưa có tin nhắn nào</p>
      </div>
    );
  }

  return (
    <div className="relative flex flex-1 flex-col overflow-hidden">
      <div
        ref={listRef}
        onScroll={handleScroll}
        // Tắt scroll anchoring của trình duyệt để không cộng dồn với đoạn tự bù scrollTop.
        className="flex flex-1 flex-col gap-4 overflow-y-auto p-4 [overflow-anchor:none] md:p-5"
      >
      {hasNextPage && (
        <div className="flex flex-col items-center gap-2 py-1">
          {isFetchingNextPage && (
            <p role="status" className="text-label-sm text-secondary-text">
              Đang tải tin cũ hơn...
            </p>
          )}
          {!isFetchingNextPage && isFetchNextPageError && (
            <div className="flex flex-wrap items-center justify-center gap-2">
              <p role="alert" className="text-label-sm text-error">
                {errorMessage(fetchNextPageError)}
              </p>
              <Button
                variant="secondary"
                onClick={triggerLoadMore}
                className="h-8 px-3 text-label-sm"
              >
                Thử lại
              </Button>
            </div>
          )}
          {!isFetchingNextPage && !isFetchNextPageError && (
            <Button
              variant="secondary"
              onClick={triggerLoadMore}
              className="h-8 px-3 text-label-sm"
            >
              Xem tin cũ hơn
            </Button>
          )}
        </div>
      )}

      {messages.map((message, index) => {
        const dateKey = getVietnamDateKey(message.createdAt);
        const prevDateKey =
          index > 0 ? getVietnamDateKey(messages[index - 1].createdAt) : "";
        const showDateSeparator = Boolean(dateKey && dateKey !== prevDateKey);

        return (
          <div key={message.id} className="flex flex-col gap-4">
            {showDateSeparator && (
              <div className="flex justify-center">
                <span className="rounded-md bg-surface-container px-3 py-1 text-label-sm text-secondary-text">
                  {formatDateSeparator(dateKey)}
                </span>
              </div>
            )}
            <MessageItem message={message} isOwn={message.sender.id === currentUserId} />
          </div>
        );
      })}
      </div>
      {showNewMessageButton && (
        <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center px-4">
          <Button
            variant="primary"
            onClick={handleScrollToLatest}
            className="pointer-events-auto h-9 shadow-subtle"
          >
            Có tin nhắn mới
          </Button>
        </div>
      )}
    </div>
  );
}

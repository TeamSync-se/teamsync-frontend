"use client";

import { Button } from "@/components/ui/button";
import { errorMessage } from "@/lib/form-errors";
import { formatDateSeparator, getVietnamDateKey } from "@/features/chat/format";
import type { Message } from "@/features/chat/types";
import { useChatScroll } from "@/features/chat/use-chat-scroll";
import { MessageItem } from "@/features/chat/components/message-item";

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
  const { listRef, showNewMessageButton, triggerLoadMore, handleScroll, handleScrollToLatest } =
    useChatScroll({
      messages, currentUserId, isLoading, isFetchingNextPage, hasNextPage,
      isFetchNextPageError, onLoadMore, scrollToBottomSignal,
    });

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

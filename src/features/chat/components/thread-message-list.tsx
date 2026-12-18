"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDateSeparator, formatMessageTime, getVietnamDateKey } from "@/features/chat/format";
import type { ThreadMessage } from "@/features/chat/thread-types";
import { useChatScroll } from "@/features/chat/use-chat-scroll";
import { errorMessage } from "@/lib/form-errors";
import { initials } from "@/lib/initials";

type ThreadMessageListProps = {
  messages: readonly ThreadMessage[];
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

export function ThreadMessageList({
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
}: ThreadMessageListProps) {
  const { listRef, showNewMessageButton, triggerLoadMore, handleScroll, handleScrollToLatest } =
    useChatScroll({
      messages,
      currentUserId,
      isLoading,
      isFetchingNextPage,
      hasNextPage,
      isFetchNextPageError,
      onLoadMore,
      scrollToBottomSignal,
    });

  if (isLoading) {
    return (
      <div
        role="status"
        aria-label="Đang tải phản hồi"
        className="flex flex-1 flex-col gap-3 overflow-y-auto p-4"
      >
        <div className="h-16 w-4/5 animate-pulse rounded-lg bg-surface-container-low" />
        <div className="h-14 w-3/4 animate-pulse rounded-lg bg-surface-container-low" />
        <div className="h-16 w-5/6 animate-pulse rounded-lg bg-surface-container-low" />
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
        <p className="text-body-md text-secondary-text">
          Chưa có phản hồi nào. Hãy bắt đầu cuộc thảo luận.
        </p>
      </div>
    );
  }

  return (
    <div className="relative flex flex-1 flex-col overflow-hidden">
      <div
        ref={listRef}
        onScroll={handleScroll}
        // Tắt scroll anchoring của trình duyệt để không cộng dồn với đoạn tự bù scrollTop.
        className="flex flex-1 flex-col gap-3 overflow-y-auto p-4 [overflow-anchor:none]"
      >
        {hasNextPage && (
          <div className="flex flex-col items-center gap-2 py-1">
            {isFetchingNextPage && (
              <p role="status" className="text-label-sm text-secondary-text">
                Đang tải phản hồi cũ hơn...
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
                Xem phản hồi cũ hơn
              </Button>
            )}
          </div>
        )}

        {messages.map((message, index) => {
          const dateKey = getVietnamDateKey(message.createdAt);
          const prevDateKey =
            index > 0 ? getVietnamDateKey(messages[index - 1].createdAt) : "";
          const showDateSeparator = Boolean(dateKey && dateKey !== prevDateKey);
          const isOwn = message.sender.id === currentUserId;
          const sentTime = formatMessageTime(message.createdAt);

          return (
            <div key={message.id} className="flex flex-col gap-3">
              {showDateSeparator && (
                <div className="flex justify-center">
                  <span className="rounded-md bg-surface-container px-3 py-1 text-label-sm text-secondary-text">
                    {formatDateSeparator(dateKey)}
                  </span>
                </div>
              )}

              <div className="flex items-start gap-2.5">
                <div
                  aria-hidden="true"
                  className={`flex size-8 shrink-0 items-center justify-center rounded-lg text-label-sm font-semibold ${
                    isOwn
                      ? "bg-primary-container text-on-primary"
                      : "bg-surface-container-high text-primary-text"
                  }`}
                >
                  {initials(message.sender.fullName)}
                </div>

                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                    <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                      <span className="truncate text-label-md font-semibold text-primary-text">
                        {message.sender.fullName}
                      </span>
                      {isOwn && <Badge tone="info">Bạn</Badge>}
                    </div>
                    {sentTime && (
                      <time
                        dateTime={message.createdAt}
                        className="shrink-0 text-label-sm text-secondary-text"
                      >
                        {sentTime}
                      </time>
                    )}
                  </div>

                  <div
                    className={`rounded-lg border px-3 py-2 ${
                      isOwn
                        ? "border-primary-fixed bg-primary-subtle text-primary-text"
                        : "border-border bg-surface-container-low text-primary-text"
                    }`}
                  >
                    <p className="whitespace-pre-wrap break-words text-body-md [overflow-wrap:anywhere]">
                      {message.content}
                    </p>
                  </div>
                </div>
              </div>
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
            Có phản hồi mới
          </Button>
        </div>
      )}
    </div>
  );
}

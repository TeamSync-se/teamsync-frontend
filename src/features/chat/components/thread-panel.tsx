"use client";

import { MessageSquare } from "lucide-react";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { ApiError } from "@/lib/api-client";
import {
  flattenThreadMessages,
  useSendThreadMessage,
  useThreadMessages,
} from "../thread-hooks";
import { useThreadRealtime } from "../thread-realtime";
import type { ThreadTargetType } from "../thread-types";
import { ThreadComposer } from "./thread-composer";
import { ThreadMessageList } from "./thread-message-list";

type ThreadPanelProps = {
  groupId: string;
  targetType: ThreadTargetType;
  targetId: number;
  currentUserId: number;
  onNotFound: () => void;
  headerAction?: ReactNode;
};

export function ThreadPanel({
  groupId,
  targetType,
  targetId,
  currentUserId,
  onNotFound,
  headerAction,
}: ThreadPanelProps) {
  const [scrollToBottomSignal, setScrollToBottomSignal] = useState(0);
  const {
    data,
    error,
    isPending,
    isError,
    isFetching,
    refetch,
    hasNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
    fetchNextPage,
  } = useThreadMessages(groupId, targetType, targetId);

  const sendMutation = useSendThreadMessage(groupId, targetType, targetId);
  const realtime = useThreadRealtime(groupId, targetType, targetId, {
    onNotFound,
  });

  useEffect(() => {
    if (error instanceof ApiError && error.status === 404) {
      onNotFound();
    }
  }, [error, onNotFound]);

  const messages = useMemo(() => flattenThreadMessages(data?.pages), [data?.pages]);
  const totalItems = data?.pages[0]?.totalItems ?? 0;

  async function handleSend(content: string) {
    try {
      await sendMutation.mutateAsync(content);
      setScrollToBottomSignal((prev) => prev + 1);
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) {
        onNotFound();
      }
      throw err;
    }
  }

  return (
    <section
      aria-label="Thảo luận"
      className="flex h-[480px] flex-col overflow-hidden rounded-lg border border-border bg-surface lg:h-[560px]"
    >
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3">
        <div className="flex flex-wrap items-center gap-2">
          <MessageSquare className="size-5 shrink-0 text-secondary-text" aria-hidden="true" />
          <h2 className="text-headline-sm text-primary-text">Thảo luận</h2>
          <Badge tone="neutral">{totalItems} phản hồi</Badge>
        </div>
        {headerAction ? <div className="shrink-0">{headerAction}</div> : null}
      </header>

      {realtime.status === "reconnecting" && (
        <div
          role="status"
          className="border-b border-tertiary-fixed-dim bg-tertiary-fixed px-4 py-1.5 text-label-sm text-on-tertiary-fixed-variant"
        >
          {realtime.errorMessage && `${realtime.errorMessage} `}
          Mất kết nối, đang kết nối lại...
        </div>
      )}

      <ThreadMessageList
        messages={messages}
        currentUserId={currentUserId}
        isLoading={isPending}
        isError={isError && !isFetchNextPageError}
        error={error}
        isRetrying={isFetching && !isFetchingNextPage}
        onRetry={() => void refetch()}
        hasNextPage={Boolean(hasNextPage)}
        isFetchingNextPage={isFetchingNextPage}
        isFetchNextPageError={isFetchNextPageError}
        fetchNextPageError={isFetchNextPageError ? error : null}
        onLoadMore={() => {
          if (!isFetchingNextPage) void fetchNextPage();
        }}
        scrollToBottomSignal={scrollToBottomSignal}
      />

      <ThreadComposer isSending={sendMutation.isPending} onSend={handleSend} />
    </section>
  );
}

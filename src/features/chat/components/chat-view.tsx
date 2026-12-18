"use client";

import { useEffect, useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { ApiError } from "@/lib/api-client";
import { flattenMessages, useGroupMessages, useSendMessage } from "../hooks";
import { useChatRealtime } from "../realtime";
import { MessageComposer } from "./message-composer";
import { MessageList } from "./message-list";

type ChatViewProps = {
  groupId: string;
  groupName: string;
  currentUserId: number;
  onGroupGone: () => void;
};

export function ChatView({
  groupId,
  groupName,
  currentUserId,
  onGroupGone,
}: ChatViewProps) {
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
  } = useGroupMessages(groupId);

  const sendMutation = useSendMessage(groupId);
  const realtime = useChatRealtime(groupId, { onGroupGone });

  useEffect(() => {
    if (error instanceof ApiError && error.status === 404) {
      onGroupGone();
    }
  }, [error, onGroupGone]);

  const messages = useMemo(() => flattenMessages(data?.pages), [data?.pages]);

  async function handleSend(content: string) {
    try {
      await sendMutation.mutateAsync({ content });
      setScrollToBottomSignal((prev) => prev + 1);
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) {
        onGroupGone();
      }
      throw err;
    }
  }

  return (
    <section
      aria-label="Nhắn tin nhóm"
      className="flex h-full min-h-[400px] flex-col overflow-hidden rounded-lg border border-border bg-surface"
    >
      <header className="border-b border-border px-4 py-3 md:px-5 md:py-4">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-headline-md text-primary-text">Nhắn tin nhóm</h1>
          <Badge tone="info">Kênh chung</Badge>
        </div>
        <p className="mt-0.5 break-words text-body-md text-secondary-text">
          Kênh trao đổi chung của nhóm {groupName}
        </p>
      </header>

      {realtime.status === "reconnecting" && (
        <div
          role="status"
          className="border-b border-tertiary-fixed-dim bg-tertiary-fixed px-4 py-1.5 text-label-sm text-on-tertiary-fixed-variant md:px-5"
        >
          {realtime.errorMessage && `${realtime.errorMessage} `}
          Mất kết nối, đang kết nối lại...
        </div>
      )}

      <MessageList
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

      <MessageComposer isSending={sendMutation.isPending} onSend={handleSend} />
    </section>
  );
}

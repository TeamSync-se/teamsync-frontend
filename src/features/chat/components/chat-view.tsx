"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { ApiError } from "@/lib/api-client";
import { flattenMessages, useGroupMessages, useSendMessage } from "../hooks";
import { useChatRealtime } from "../realtime";
import type { SummaryTopic } from "../types";
import { useAiSummaryState } from "../use-ai-summary-state";
import { useMessageSearchState } from "../use-message-search-state";
import { AiSummaryPanel } from "./ai-summary-panel";
import { AiSummaryToggle } from "./ai-summary-toggle";
import { MessageComposer } from "./message-composer";
import { MessageList } from "./message-list";
import { MessageSearchBar } from "./message-search-bar";
import { MessageSearchResults } from "./message-search-results";
import { MessageSearchToggle } from "./message-search-toggle";

const GROUP_CHAT_TOPIC: SummaryTopic = { sourceType: "GROUP_CHAT" };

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
  const searchToggleRef = useRef<HTMLButtonElement>(null);
  const summary = useAiSummaryState();
  const search = useMessageSearchState();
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

  function handleSummaryNotFound() {
    summary.close();
    onGroupGone();
  }

  function handleCloseSearch() {
    search.close();
    searchToggleRef.current?.focus();
  }

  function handleOpenSummary() {
    // Dưới `lg` kết quả tìm kiếm nằm trên khung tóm tắt; từ `lg` hai phần nằm cạnh nhau.
    if (!window.matchMedia("(min-width: 64rem)").matches) search.close();
    summary.open();
  }

  const hasSearchQuery = search.searchInput.trim() !== "";

  return (
    <section
      aria-label="Nhắn tin nhóm"
      className="flex h-full min-h-[400px] flex-col overflow-hidden rounded-lg border border-border bg-surface"
    >
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-border px-4 py-3 md:px-5 md:py-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-headline-md text-primary-text">Nhắn tin nhóm</h1>
            <Badge tone="info">Kênh chung</Badge>
          </div>
          <p className="mt-0.5 break-words text-body-md text-secondary-text">
            Kênh trao đổi chung của nhóm {groupName}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <MessageSearchToggle
            ref={searchToggleRef}
            isOpen={search.isOpen}
            onToggle={search.isOpen ? handleCloseSearch : search.open}
          />
          <AiSummaryToggle
            isOpen={summary.isOpen}
            hasResult={summary.hasResult}
            panelId={summary.panelId}
            onOpen={handleOpenSummary}
          />
        </div>
      </header>

      {search.isOpen && (
        <MessageSearchBar
          value={search.searchInput}
          onChange={search.changeSearch}
          onClose={handleCloseSearch}
        />
      )}

      {realtime.status === "reconnecting" && (
        <div
          role="status"
          className="border-b border-tertiary-fixed-dim bg-tertiary-fixed px-4 py-1.5 text-label-sm text-on-tertiary-fixed-variant md:px-5"
        >
          {realtime.errorMessage && `${realtime.errorMessage} `}
          Mất kết nối, đang kết nối lại...
        </div>
      )}

      <div className="relative flex min-h-0 flex-1">
        <div className="relative flex min-w-0 flex-1 flex-col">
          {/* Giữ khung chat trong trang khi bị che để không mất vị trí cuộn và tin đang soạn. */}
          <div inert={hasSearchQuery} className="flex min-h-0 flex-1 flex-col">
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
          </div>

          {hasSearchQuery && (
            <MessageSearchResults
              groupId={groupId}
              currentUserId={currentUserId}
              keyword={search.appliedQ}
              isDebouncing={search.isDebouncing}
              onNotFound={onGroupGone}
            />
          )}
        </div>

        {summary.isOpen && (
          <AiSummaryPanel
            id={summary.panelId}
            groupId={groupId}
            topic={GROUP_CHAT_TOPIC}
            isCovered={hasSearchQuery}
            onClose={summary.close}
            onResultChange={summary.setHasResult}
            onNotFound={handleSummaryNotFound}
          />
        )}
      </div>
    </section>
  );
}

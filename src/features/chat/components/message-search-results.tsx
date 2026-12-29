"use client";

import { useEffect, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/lib/api-client";
import { errorMessage } from "@/lib/form-errors";
import { flattenSearchResults, useMessageSearch } from "../hooks";
import { MessageSearchItem } from "./message-search-item";

type MessageSearchResultsProps = {
  groupId: string;
  currentUserId: number;
  /** Từ khóa đã áp dụng; rỗng khi người dùng mới gõ lần đầu và chưa ngừng gõ. */
  keyword: string;
  /** Ô nhập đang khác `keyword`: hiện khung chờ, không hiện kết quả của từ khóa cũ. */
  isDebouncing: boolean;
  /** `404`: nhóm không còn hoặc người dùng vừa bị loại. */
  onNotFound: () => void;
};

/** Lớp kết quả tìm kiếm, phủ lên danh sách tin và ô nhập tin nhắn. */
export function MessageSearchResults({
  groupId,
  currentUserId,
  keyword,
  isDebouncing,
  onNotFound,
}: MessageSearchResultsProps) {
  const {
    data,
    error,
    isPending,
    refetch,
    hasNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
    fetchNextPage,
  } = useMessageSearch(groupId, keyword);

  useEffect(() => {
    if (error instanceof ApiError && error.status === 404) onNotFound();
  }, [error, onNotFound]);

  const messages = useMemo(() => flattenSearchResults(data?.pages), [data?.pages]);
  const isLoading = isDebouncing || isPending;
  const totalItems = data?.pages.at(-1)?.totalItems ?? 0;
  const isEmpty = messages.length === 0;
  const emptyText = `Không tìm thấy tin nhắn nào chứa "${keyword}"`;
  const loadMoreLabel = isFetchNextPageError ? "Thử lại" : "Xem thêm kết quả";

  return (
    <div
      role="region"
      aria-label="Kết quả tìm kiếm tin nhắn"
      className="absolute inset-0 z-20 flex flex-col overflow-y-auto bg-surface p-4 md:p-5"
    >
      <p aria-live="polite" className="sr-only">
        {!isLoading && data && (isEmpty ? emptyText : `${totalItems} tin nhắn`)}
      </p>

      {isLoading && (
        <div role="status" aria-label="Đang tìm tin nhắn" className="flex flex-col gap-3">
          <div className="h-5 w-28 animate-pulse rounded-md bg-surface-container-low" />
          <div className="h-20 animate-pulse rounded-lg bg-surface-container-low" />
          <div className="h-20 animate-pulse rounded-lg bg-surface-container-low" />
        </div>
      )}

      {!isLoading && !data && (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center">
          <p role="alert" className="text-body-md text-error">
            {errorMessage(error)}
          </p>
          <Button variant="secondary" onClick={() => void refetch()}>
            Thử lại
          </Button>
        </div>
      )}

      {!isLoading && data && isEmpty && (
        <div className="flex flex-1 flex-col items-center justify-center gap-1.5 text-center">
          <p className="text-body-md text-primary-text [overflow-wrap:anywhere]">{emptyText}</p>
          <p className="text-body-md text-secondary-text">
            Kiểm tra lại dấu tiếng Việt hoặc thử từ khóa khác.
          </p>
        </div>
      )}

      {!isLoading && !isEmpty && (
        <div className="flex flex-col gap-3">
          <p className="text-label-md text-secondary-text">{totalItems} tin nhắn</p>
          <ul className="flex flex-col gap-3">
            {messages.map((message) => (
              <MessageSearchItem
                key={message.id}
                message={message}
                keyword={keyword}
                isOwn={message.sender.id === currentUserId}
              />
            ))}
          </ul>
          {hasNextPage && (
            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
              {isFetchNextPageError && !isFetchingNextPage && (
                <p role="alert" className="text-label-sm text-error">
                  {errorMessage(error)}
                </p>
              )}
              <Button
                variant="secondary"
                size="sm"
                onClick={() => void fetchNextPage({ cancelRefetch: false })}
                disabled={isFetchingNextPage}
              >
                {isFetchingNextPage ? "Đang tải..." : loadMoreLabel}
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

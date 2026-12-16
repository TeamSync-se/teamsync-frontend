"use client";

import { AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MeetingVoteResultsSkeleton } from "@/features/meetings/components/meeting-detail-skeleton";
import { MeetingListError } from "@/features/meetings/components/meeting-list-error";
import { MeetingVoteMatrix } from "@/features/meetings/components/meeting-vote-matrix";
import { MeetingVoteSuggestionsCard } from "@/features/meetings/components/meeting-vote-suggestions-card";
import type { MeetingVotesSummary } from "@/features/meetings/types";
import { ApiError } from "@/lib/api-client";

type MeetingVoteResultsSectionProps = {
  votes?: MeetingVotesSummary;
  confirmedSlotId: number | null;
  isLoading: boolean;
  isFetching: boolean;
  error: unknown;
  onRetry: () => void;
  hideSuggestionsCard?: boolean;
};

/** Điều phối khối kết quả & gợi ý khung giờ (màn hình 5.4) với đủ trạng thái tải, lỗi, rỗng và có dữ liệu. */
export function MeetingVoteResultsSection({
  votes,
  confirmedSlotId,
  isLoading,
  isFetching,
  error,
  onRetry,
  hideSuggestionsCard = false,
}: MeetingVoteResultsSectionProps) {
  if (isLoading && !votes) {
    return <MeetingVoteResultsSkeleton />;
  }

  const errorMessage =
    error instanceof ApiError
      ? error.message
      : "Không tải được kết quả tổng hợp bình chọn. Vui lòng thử lại.";
  const isNotFound =
    error instanceof ApiError &&
    (error.status === 404 || error.code === "NOT_FOUND");

  if (error && !votes) {
    return (
      <MeetingListError
        title={
          isNotFound
            ? "Không tìm thấy dữ liệu bình chọn"
            : "Không tải được kết quả bình chọn"
        }
        message={errorMessage}
        isNotFound={isNotFound}
        isRetrying={isFetching}
        onRetry={onRetry}
      />
    );
  }

  if (!votes) {
    return <MeetingVoteResultsSkeleton />;
  }

  return (
    <div className="flex min-w-0 flex-col gap-6">
      {error ? (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-error-container bg-error-container/40 px-4 py-3 text-body-md text-on-error-container"
        >
          <div className="flex items-center gap-2">
            <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
            <span>{errorMessage}</span>
          </div>
          <Button variant="secondary" disabled={isFetching} onClick={onRetry}>
            {isFetching ? "Đang thử lại..." : "Thử lại"}
          </Button>
        </div>
      ) : null}

      <MeetingVoteMatrix votes={votes} confirmedSlotId={confirmedSlotId} />
      {!hideSuggestionsCard ? (
        <MeetingVoteSuggestionsCard
          votes={votes}
          confirmedSlotId={confirmedSlotId}
        />
      ) : null}
    </div>
  );
}

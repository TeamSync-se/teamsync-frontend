"use client";

import { MeetingConfirmAccessState } from "@/features/meetings/components/meeting-confirm-access-state";
import { MeetingConfirmSection } from "@/features/meetings/components/meeting-confirm-section";
import { MeetingInfoCard } from "@/features/meetings/components/meeting-info-card";
import { MeetingVoteResultsSection } from "@/features/meetings/components/meeting-vote-results-section";
import { MeetingVoteSection } from "@/features/meetings/components/meeting-vote-section";
import type { ConfirmStatusNotice } from "@/features/meetings/confirm-hooks";
import type {
  MeetingDetail,
  MeetingVotesSummary,
} from "@/features/meetings/types";

type MeetingVotingViewProps = {
  groupId: number;
  meeting: MeetingDetail;
  votes?: MeetingVotesSummary;
  isVotesLoading: boolean;
  isVotesFetching: boolean;
  votesError: unknown;
  onRetryVotes: () => void;
  canConfirm: boolean;
  isViewerPending: boolean;
  viewerError: unknown;
  isViewerFetching: boolean;
  onRetryViewer: () => void;
  confirmNotice: ConfirmStatusNotice | null;
  onStatusNotice: (notice: ConfirmStatusNotice) => void;
  onRefresh: () => void;
};

/** Giao diện cuộc họp đang bình chọn (5.3) kèm kết quả và khối chốt lịch (5.4). */
export function MeetingVotingView({
  groupId,
  meeting,
  votes,
  isVotesLoading,
  isVotesFetching,
  votesError,
  onRetryVotes,
  canConfirm,
  isViewerPending,
  viewerError,
  isViewerFetching,
  onRetryViewer,
  confirmNotice,
  onStatusNotice,
  onRefresh,
}: MeetingVotingViewProps) {
  return (
    <div className="flex min-w-0 flex-col gap-6">
      <MeetingInfoCard meeting={meeting} votes={votes} />
      {votes ? (
        <MeetingVoteSection
          groupId={groupId}
          meeting={meeting}
          votes={votes}
          onRefresh={onRefresh}
        />
      ) : null}
      <MeetingVoteResultsSection
        votes={votes}
        confirmedSlotId={meeting.confirmedSlotId}
        isLoading={isVotesLoading}
        isFetching={isVotesFetching}
        error={votesError}
        onRetry={onRetryVotes}
        hideSuggestionsCard={canConfirm || isViewerPending}
      />
      {!canConfirm && confirmNotice?.tone === "error" ? (
        <div
          role="alert"
          className="rounded-lg border border-error-container bg-error-container/40 px-4 py-3 text-body-md text-on-error-container"
        >
          {confirmNotice.message}
        </div>
      ) : null}
      {canConfirm ? (
        <MeetingConfirmSection
          groupId={groupId}
          meeting={meeting}
          votes={votes}
          onConfirmed={() =>
            onStatusNotice({
              tone: "info",
              message:
                "Lịch họp chính thức đã được chốt và thông báo đến tất cả thành viên tham gia.",
            })
          }
          onRefresh={onRefresh}
          onStatusNotice={onStatusNotice}
        />
      ) : (
        <MeetingConfirmAccessState
          isPending={isViewerPending}
          error={viewerError}
          isRetrying={isViewerFetching}
          onRetry={onRetryViewer}
        />
      )}
    </div>
  );
}

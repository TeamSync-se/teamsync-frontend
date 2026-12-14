"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { MeetingConfirmedView } from "@/features/meetings/components/meeting-confirmed-view";
import { MeetingDetailSkeleton } from "@/features/meetings/components/meeting-detail-skeleton";
import { MeetingListError } from "@/features/meetings/components/meeting-list-error";
import { MeetingRefreshErrorBanner } from "@/features/meetings/components/meeting-refresh-error-banner";
import { MeetingVotingView } from "@/features/meetings/components/meeting-voting-view";
import type { ConfirmStatusNotice } from "@/features/meetings/confirm-hooks";
import { useMeetingDetail, useMeetingViewerContext, useMeetingVotes } from "@/features/meetings/hooks";
import { clearMeetingAuthCookie, isUnauthorizedApiError } from "@/features/meetings/vote-errors";
import { ApiError } from "@/lib/api-client";

type MeetingDetailContentProps = { groupId: number; meetingId: number };

/** Điều phối chi tiết cuộc họp, bình chọn (5.3), chốt lịch (5.4) và chi tiết đã chốt (5.5). */
export function MeetingDetailContent({ groupId, meetingId }: MeetingDetailContentProps) {
  const router = useRouter();
  const detailQuery = useMeetingDetail(groupId, meetingId);
  const votesQuery = useMeetingVotes(groupId, meetingId);
  const viewerQuery = useMeetingViewerContext(groupId);
  const [confirmNotice, setConfirmNotice] =
    useState<ConfirmStatusNotice | null>(null);

  const isUnauthorized =
    isUnauthorizedApiError(detailQuery.error) ||
    isUnauthorizedApiError(votesQuery.error) ||
    isUnauthorizedApiError(viewerQuery.error);

  useEffect(() => {
    if (!isUnauthorized) return;
    clearMeetingAuthCookie();
    router.replace("/login");
  }, [isUnauthorized, router]);

  const refetchAll = () => {
    void detailQuery.refetch();
    void votesQuery.refetch();
    void viewerQuery.refetch();
  };

  if (isUnauthorized) return <MeetingDetailSkeleton />;
  if (detailQuery.isError && !detailQuery.data) {
    const activeError = detailQuery.error;
    const isNotFound =
      activeError instanceof ApiError &&
      (activeError.status === 404 || activeError.code === "NOT_FOUND");
    const msg =
      activeError instanceof ApiError
        ? activeError.message
        : "Không tải được dữ liệu cuộc họp. Vui lòng thử lại.";
    return (
      <MeetingListError
        title={isNotFound ? "Không tìm thấy cuộc họp" : "Không tải được chi tiết cuộc họp"}
        message={msg}
        isNotFound={isNotFound}
        isRetrying={detailQuery.isFetching || votesQuery.isFetching}
        onRetry={refetchAll}
      />
    );
  }

  const meeting = detailQuery.data;
  if (
    detailQuery.isPending ||
    !meeting ||
    (meeting.status === "VOTING" && votesQuery.isPending && !votesQuery.data && !votesQuery.isError)
  ) {
    return <MeetingDetailSkeleton />;
  }

  if (meeting.status === "CONFIRMED") {
    return (
      <div className="flex min-w-0 flex-col gap-6">
        {detailQuery.isError ? (
          <MeetingRefreshErrorBanner
            message={
              detailQuery.error instanceof ApiError
                ? detailQuery.error.message
                : "Không làm mới được thông tin cuộc họp."
            }
            isRetrying={detailQuery.isFetching}
            onRetry={refetchAll}
          />
        ) : null}
        <MeetingConfirmedView
          meeting={meeting}
          statusNotice={confirmNotice}
          votes={votesQuery.data}
          isVotesLoading={votesQuery.isPending}
          isVotesFetching={votesQuery.isFetching}
          votesError={votesQuery.isError ? votesQuery.error : null}
          onRetryVotes={() => void votesQuery.refetch()}
        />
      </div>
    );
  }

  const isViewerPending = viewerQuery.isPending && !viewerQuery.data && !viewerQuery.isError;
  const viewerError = viewerQuery.isError && !viewerQuery.data ? viewerQuery.error : null;

  if (viewerError instanceof ApiError && (viewerError.status === 404 || viewerError.code === "NOT_FOUND")) {
    return (
      <MeetingListError
        title="Không tìm thấy nhóm"
        message={viewerError.message}
        isNotFound
        isRetrying={viewerQuery.isFetching}
        onRetry={() => void viewerQuery.refetch()}
      />
    );
  }

  const canConfirm =
    Boolean(viewerQuery.data) &&
    (viewerQuery.data?.currentUserId === meeting.creator.id ||
      viewerQuery.data?.myRole === "LEADER");

  return (
    <MeetingVotingView
      groupId={groupId}
      meeting={meeting}
      votes={votesQuery.data}
      isVotesLoading={votesQuery.isPending}
      isVotesFetching={votesQuery.isFetching}
      votesError={votesQuery.isError ? votesQuery.error : null}
      onRetryVotes={() => void votesQuery.refetch()}
      canConfirm={canConfirm}
      isViewerPending={isViewerPending}
      viewerError={viewerError}
      isViewerFetching={viewerQuery.isFetching}
      onRetryViewer={() => void viewerQuery.refetch()}
      confirmNotice={confirmNotice}
      onStatusNotice={setConfirmNotice}
      onRefresh={refetchAll}
    />
  );
}

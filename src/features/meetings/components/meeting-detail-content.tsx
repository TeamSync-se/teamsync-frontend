"use client";

import { AlertCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { MeetingConfirmSection } from "@/features/meetings/components/meeting-confirm-section";
import { MeetingConfirmedView } from "@/features/meetings/components/meeting-confirmed-view";
import { MeetingDetailSkeleton } from "@/features/meetings/components/meeting-detail-skeleton";
import { MeetingInfoCard } from "@/features/meetings/components/meeting-info-card";
import { MeetingListError } from "@/features/meetings/components/meeting-list-error";
import { MeetingVoteResultsSection } from "@/features/meetings/components/meeting-vote-results-section";
import { MeetingVoteSection } from "@/features/meetings/components/meeting-vote-section";
import type { ConfirmStatusNotice } from "@/features/meetings/confirm-hooks";
import {
  useMeetingDetail,
  useMeetingViewerContext,
  useMeetingVotes,
} from "@/features/meetings/hooks";
import {
  clearMeetingAuthCookie,
  isUnauthorizedApiError,
} from "@/features/meetings/vote-errors";
import { ApiError } from "@/lib/api-client";

type MeetingDetailContentProps = {
  groupId: number;
  meetingId: number;
};

/** Điều phối chi tiết cuộc họp, bình chọn (5.3), chốt lịch (5.4) và chi tiết đã chốt (5.5). */
export function MeetingDetailContent({
  groupId,
  meetingId,
}: MeetingDetailContentProps) {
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
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-error-container bg-error-container/40 px-4 py-3 text-body-md text-on-error-container"
          >
            <div className="flex items-center gap-2">
              <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
              <span>
                {detailQuery.error instanceof ApiError
                  ? detailQuery.error.message
                  : "Không làm mới được thông tin cuộc họp."}
              </span>
            </div>
            <Button variant="secondary" disabled={detailQuery.isFetching} onClick={refetchAll}>
              {detailQuery.isFetching ? "Đang thử lại..." : "Thử lại"}
            </Button>
          </div>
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

  const canConfirm =
    Boolean(viewerQuery.data) &&
    (viewerQuery.data?.currentUserId === meeting.creator.id ||
      viewerQuery.data?.myRole === "LEADER");

  return (
    <div className="flex min-w-0 flex-col gap-6">
      <MeetingInfoCard meeting={meeting} votes={votesQuery.data} />
      {votesQuery.data ? (
        <MeetingVoteSection
          groupId={groupId}
          meeting={meeting}
          votes={votesQuery.data}
          onRefresh={refetchAll}
        />
      ) : null}
      <MeetingVoteResultsSection
        votes={votesQuery.data}
        confirmedSlotId={meeting.confirmedSlotId}
        isLoading={votesQuery.isPending}
        isFetching={votesQuery.isFetching}
        error={votesQuery.isError ? votesQuery.error : null}
        onRetry={() => void votesQuery.refetch()}
        hideSuggestionsCard={canConfirm}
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
          votes={votesQuery.data}
          onConfirmed={() =>
            setConfirmNotice({
              tone: "info",
              message:
                "Lịch họp chính thức đã được chốt và thông báo đến tất cả thành viên tham gia.",
            })
          }
          onRefresh={refetchAll}
          onStatusNotice={setConfirmNotice}
        />
      ) : null}
    </div>
  );
}

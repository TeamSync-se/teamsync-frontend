"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { MeetingDetailSkeleton } from "@/features/meetings/components/meeting-detail-skeleton";
import { MeetingInfoCard } from "@/features/meetings/components/meeting-info-card";
import { MeetingListError } from "@/features/meetings/components/meeting-list-error";
import { MeetingVoteResultsSection } from "@/features/meetings/components/meeting-vote-results-section";
import { MeetingVoteSection } from "@/features/meetings/components/meeting-vote-section";
import {
  useMeetingDetail,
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

/** Điều phối tải song song chi tiết cuộc họp và tổng hợp bình chọn cho màn hình 5.3 & 5.4. */
export function MeetingDetailContent({
  groupId,
  meetingId,
}: MeetingDetailContentProps) {
  const router = useRouter();
  const detailQuery = useMeetingDetail(groupId, meetingId);
  const votesQuery = useMeetingVotes(groupId, meetingId);

  const isUnauthorized =
    isUnauthorizedApiError(detailQuery.error) ||
    isUnauthorizedApiError(votesQuery.error);

  useEffect(() => {
    if (!isUnauthorized) return;
    clearMeetingAuthCookie();
    router.replace("/login");
  }, [isUnauthorized, router]);

  const refetchAll = () => {
    void detailQuery.refetch();
    void votesQuery.refetch();
  };

  if (isUnauthorized) {
    return <MeetingDetailSkeleton />;
  }

  if (detailQuery.isError && !detailQuery.data) {
    const activeError = detailQuery.error;
    const isNotFound =
      activeError instanceof ApiError &&
      (activeError.status === 404 || activeError.code === "NOT_FOUND");
    const errorMessage =
      activeError instanceof ApiError
        ? activeError.message
        : "Không tải được dữ liệu cuộc họp. Vui lòng thử lại.";

    return (
      <MeetingListError
        title={
          isNotFound
            ? "Không tìm thấy cuộc họp"
            : "Không tải được chi tiết cuộc họp"
        }
        message={errorMessage}
        isNotFound={isNotFound}
        isRetrying={detailQuery.isFetching || votesQuery.isFetching}
        onRetry={refetchAll}
      />
    );
  }

  if (
    detailQuery.isPending ||
    !detailQuery.data ||
    (votesQuery.isPending && !votesQuery.data && !votesQuery.isError)
  ) {
    return <MeetingDetailSkeleton />;
  }

  return (
    <div className="flex min-w-0 flex-col gap-6">
      <MeetingInfoCard meeting={detailQuery.data} votes={votesQuery.data} />
      {votesQuery.data ? (
        <MeetingVoteSection
          groupId={groupId}
          meeting={detailQuery.data}
          votes={votesQuery.data}
          onRefresh={refetchAll}
        />
      ) : null}
      <MeetingVoteResultsSection
        votes={votesQuery.data}
        confirmedSlotId={detailQuery.data.confirmedSlotId}
        isLoading={votesQuery.isPending}
        isFetching={votesQuery.isFetching}
        error={votesQuery.isError ? votesQuery.error : null}
        onRetry={() => {
          void votesQuery.refetch();
        }}
      />
    </div>
  );
}

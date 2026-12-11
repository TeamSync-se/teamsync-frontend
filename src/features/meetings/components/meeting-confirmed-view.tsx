"use client";

import { AlertCircle, CheckCircle2, ChevronDown, ChevronUp } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { MeetingConfirmedParticipantsCard } from "@/features/meetings/components/meeting-confirmed-participants-card";
import { MeetingConfirmedScheduleCard } from "@/features/meetings/components/meeting-confirmed-schedule-card";
import { MeetingExternalLinkCard } from "@/features/meetings/components/meeting-external-link-card";
import { MeetingStatusBadge } from "@/features/meetings/components/meeting-status-badge";
import { MeetingVoteResultsSection } from "@/features/meetings/components/meeting-vote-results-section";
import type { ConfirmStatusNotice } from "@/features/meetings/confirm-hooks";
import { getUserInitials } from "@/features/meetings/format";
import type {
  MeetingDetail,
  MeetingVotesSummary,
} from "@/features/meetings/types";

type MeetingConfirmedViewProps = {
  meeting: MeetingDetail;
  statusNotice: ConfirmStatusNotice | null;
  votes?: MeetingVotesSummary;
  isVotesLoading: boolean;
  isVotesFetching: boolean;
  votesError: unknown;
  onRetryVotes: () => void;
};

/** Giao diện chi tiết cuộc họp đã chốt lịch chính thức (màn hình 5.5, phạm vi Milestone 1). */
export function MeetingConfirmedView({
  meeting,
  statusNotice,
  votes,
  isVotesLoading,
  isVotesFetching,
  votesError,
  onRetryVotes,
}: MeetingConfirmedViewProps) {
  const [showVotes, setShowVotes] = useState(false);

  return (
    <div className="flex min-w-0 flex-col gap-6">
      {statusNotice ? (
        <div
          role={statusNotice.tone === "error" ? "alert" : "status"}
          className={`flex items-start gap-2.5 rounded-lg border px-4 py-3 text-body-md ${
            statusNotice.tone === "error"
              ? "border-error-container bg-error-container/40 text-on-error-container"
              : "border-primary-fixed-dim bg-primary-subtle text-primary-container"
          }`}
        >
          {statusNotice.tone === "error" ? (
            <AlertCircle className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
          ) : (
            <CheckCircle2
              className="mt-0.5 size-5 shrink-0"
              aria-hidden="true"
            />
          )}
          <span>{statusNotice.message}</span>
        </div>
      ) : null}

      <Card className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-headline-lg text-primary-text">
            {meeting.title}
          </h1>
          <MeetingStatusBadge status={meeting.status} />
        </div>
        <div className="flex flex-wrap items-center gap-2 text-body-md text-secondary-text">
          <span>Người tổ chức:</span>
          <span
            aria-hidden="true"
            className="flex size-6 shrink-0 items-center justify-center rounded-md bg-primary-subtle text-label-sm text-primary-container"
          >
            {getUserInitials(meeting.creator.fullName)}
          </span>
          <span className="font-medium text-primary-text">
            {meeting.creator.fullName}
          </span>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="flex min-w-0 flex-col gap-6 lg:col-span-2">
          <MeetingConfirmedScheduleCard
            confirmedStartTime={meeting.confirmedStartTime}
            confirmedEndTime={meeting.confirmedEndTime}
            description={meeting.description}
          />
          <MeetingConfirmedParticipantsCard
            participants={meeting.participants}
            creatorId={meeting.creator.id}
          />
        </div>
        <div className="flex min-w-0 flex-col gap-6">
          <MeetingExternalLinkCard externalLink={meeting.externalLink} />
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <Button
          variant="secondary"
          className="w-fit"
          onClick={() => setShowVotes((prev) => !prev)}
        >
          {showVotes ? (
            <>
              <ChevronUp className="size-4" aria-hidden="true" />
              Ẩn kết quả bình chọn
            </>
          ) : (
            <>
              <ChevronDown className="size-4" aria-hidden="true" />
              Xem kết quả bình chọn tham chiếu
            </>
          )}
        </Button>
        {showVotes ? (
          <MeetingVoteResultsSection
            votes={votes}
            confirmedSlotId={meeting.confirmedSlotId}
            isLoading={isVotesLoading}
            isFetching={isVotesFetching}
            error={votesError}
            onRetry={onRetryVotes}
          />
        ) : null}
      </div>
    </div>
  );
}

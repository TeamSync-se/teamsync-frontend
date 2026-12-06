"use client";

import { CheckCircle2, Info, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { MeetingVoteLockedSection } from "@/features/meetings/components/meeting-vote-locked-section";
import { MeetingVoteSlotItem } from "@/features/meetings/components/meeting-vote-slot-item";
import { useMeetingVoteForm } from "@/features/meetings/hooks";
import type {
  MeetingDetail,
  MeetingVotesSummary,
} from "@/features/meetings/types";

type MeetingVoteSectionProps = {
  groupId: number;
  meeting: MeetingDetail;
  votes: MeetingVotesSummary;
  onRefresh: () => void;
};

/** Khối bình chọn khung giờ họp (màn hình 5.3) hỗ trợ đủ trạng thái khóa, hủy chọn và cập nhật. */
export function MeetingVoteSection({
  groupId,
  meeting,
  votes,
  onRefresh,
}: MeetingVoteSectionProps) {
  const {
    selectedIds,
    isDirty,
    hasExistingVote,
    isPending,
    errorMessage,
    fieldErrorMessages,
    successMessage,
    toggleSlot,
    resetSelection,
    submitVotes,
  } = useMeetingVoteForm(groupId, meeting.id, votes, onRefresh);

  if (meeting.status === "CONFIRMED" || !meeting.isInvited) {
    return (
      <MeetingVoteLockedSection
        meeting={meeting}
        noticeMessage={errorMessage}
      />
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <Card className="flex flex-col gap-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <h2 className="text-headline-sm text-primary-text">
              Chọn các khung giờ bạn có thể tham gia
            </h2>
            <p className="text-body-md text-secondary-text">
              Bạn có thể đánh dấu chọn nhiều khung giờ phù hợp với lịch của mình.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-md border border-primary-fixed-dim bg-primary-subtle px-3 py-1.5 text-label-sm whitespace-nowrap text-primary-container">
            <CheckCircle2 className="size-3.5 shrink-0" aria-hidden="true" />
            {selectedIds.length} khung giờ đã chọn
          </span>
        </div>

        {selectedIds.length === 0 && hasExistingVote ? (
          <div className="flex items-start gap-2 rounded-md border border-border bg-background px-3 py-2 text-body-md text-secondary-text">
            <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <span>
              Bạn đang bỏ chọn tất cả khung giờ. Nhấn &ldquo;Cập nhật bình
              chọn&rdquo; để hủy toàn bộ bình chọn của mình.
            </span>
          </div>
        ) : null}

        {meeting.timeSlots.length === 0 ? (
          <p className="rounded-md border border-border bg-background px-4 py-6 text-center text-body-md text-secondary-text">
            Cuộc họp hiện chưa có khung giờ đề xuất nào.
          </p>
        ) : (
          <div className="flex flex-col gap-3">
            {meeting.timeSlots.map((slot) => (
              <MeetingVoteSlotItem
                key={slot.id}
                slot={slot}
                checked={selectedIds.includes(slot.id)}
                disabled={isPending}
                onToggle={toggleSlot}
              />
            ))}
          </div>
        )}

        {fieldErrorMessages.length > 0 ? (
          <ul
            role="alert"
            className="list-disc space-y-1 pl-5 text-label-sm text-error"
          >
            {fieldErrorMessages.map((msg, index) => (
              <li key={`${index}-${msg}`}>{msg}</li>
            ))}
          </ul>
        ) : null}

        {errorMessage ? (
          <div
            role="alert"
            className="rounded-md border border-error-container bg-error-container/40 px-3 py-2 text-body-md text-on-error-container"
          >
            {errorMessage}
          </div>
        ) : null}

        {successMessage ? (
          <div
            role="status"
            className="rounded-md border border-primary-fixed-dim bg-primary-subtle px-3 py-2 text-body-md text-primary-container"
          >
            {successMessage}
          </div>
        ) : null}
      </Card>

      <div className="flex flex-wrap items-center justify-end gap-3">
        <Button
          variant="secondary"
          disabled={!isDirty || isPending}
          onClick={resetSelection}
        >
          Hủy bỏ
        </Button>
        <Button
          variant="primary"
          disabled={isPending || meeting.timeSlots.length === 0}
          onClick={() => void submitVotes()}
        >
          <Send className="size-4" aria-hidden="true" />
          {isPending
            ? "Đang gửi..."
            : hasExistingVote
              ? "Cập nhật bình chọn"
              : "Gửi bình chọn"}
        </Button>
      </div>
    </div>
  );
}

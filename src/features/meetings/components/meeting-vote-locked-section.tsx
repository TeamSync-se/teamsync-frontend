import { CalendarCheck2, Lock } from "lucide-react";
import { Card } from "@/components/ui/card";
import { MeetingVoteSlotItem } from "@/features/meetings/components/meeting-vote-slot-item";
import {
  formatConfirmedSchedule,
  parseSafeExternalLink,
} from "@/features/meetings/format";
import type { MeetingDetail } from "@/features/meetings/types";

type MeetingVoteLockedSectionProps = {
  meeting: MeetingDetail;
  noticeMessage?: string | null;
};

/** Hiển thị danh sách khung giờ chỉ đọc kèm lý do khóa bình chọn (đã chốt hoặc không được mời). */
export function MeetingVoteLockedSection({
  meeting,
  noticeMessage,
}: MeetingVoteLockedSectionProps) {
  const isConfirmed = meeting.status === "CONFIRMED";
  const confirmedSchedule = formatConfirmedSchedule(
    meeting.confirmedStartTime,
    meeting.confirmedEndTime,
  );
  const confirmedLink = parseSafeExternalLink(meeting.externalLink);

  return (
    <Card className="flex flex-col gap-4">
      {noticeMessage ? (
        <div
          role="alert"
          className="rounded-md border border-error-container bg-error-container/40 px-3 py-2 text-body-md text-on-error-container"
        >
          {noticeMessage}
        </div>
      ) : null}

      <div className="flex items-start gap-3 rounded-md border border-border bg-background p-4">
        <Lock
          className="mt-0.5 size-4 shrink-0 text-secondary-text"
          aria-hidden="true"
        />
        <div className="space-y-1">
          <h2 className="text-headline-sm text-primary-text">
            {isConfirmed
              ? "Cuộc họp đã chốt lịch chính thức"
              : "Bạn không nằm trong danh sách mời bình chọn"}
          </h2>
          <p className="text-body-md text-secondary-text">
            {isConfirmed
              ? "Cuộc họp đã hoàn tất chọn lịch nên không thể gửi hoặc thay đổi bình chọn."
              : "Chỉ những thành viên được mời tham gia cuộc họp mới có quyền bình chọn khung giờ."}
          </p>
        </div>
      </div>

      {isConfirmed && confirmedSchedule ? (
        <div className="flex flex-col gap-2 rounded-md border border-primary-fixed-dim bg-primary-subtle p-4">
          <div className="flex items-center gap-2 text-label-md text-primary-container">
            <CalendarCheck2 className="size-4 shrink-0" aria-hidden="true" />
            <span>
              Lịch chính thức: {confirmedSchedule.dateText} •{" "}
              {confirmedSchedule.timeText}
            </span>
          </div>
          {confirmedLink ? (
            <a
              href={confirmedLink.href}
              target="_blank"
              rel="noopener noreferrer"
              className="w-fit text-label-sm text-primary-container underline underline-offset-2 hover:text-primary-hover"
            >
              Tham gia cuộc họp: {confirmedLink.label}
            </a>
          ) : null}
        </div>
      ) : null}

      <div className="flex flex-col gap-3">
        {meeting.timeSlots.map((slot) => (
          <MeetingVoteSlotItem
            key={slot.id}
            slot={slot}
            readOnly
            isConfirmedSlot={
              isConfirmed && slot.id === meeting.confirmedSlotId
            }
          />
        ))}
      </div>
    </Card>
  );
}

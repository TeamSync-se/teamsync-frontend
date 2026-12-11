import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { MeetingDetailContent } from "@/features/meetings/components/meeting-detail-content";
import { MeetingListError } from "@/features/meetings/components/meeting-list-error";
import { parseGroupId, parseMeetingId } from "@/features/meetings/format";

type MeetingDetailViewProps = {
  rawGroupId: string;
  rawMeetingId: string;
};

/** Giao diện khung trang màn hình 5.3, 5.4 & 5.5 Chi tiết cuộc họp, bình chọn, chốt lịch và kết quả. */
export function MeetingDetailView({
  rawGroupId,
  rawMeetingId,
}: MeetingDetailViewProps) {
  const groupId = parseGroupId(rawGroupId);
  const meetingId = parseMeetingId(rawMeetingId);

  if (groupId === null || meetingId === null) {
    return (
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 pb-8">
        {groupId !== null ? (
          <Link
            href={`/groups/${groupId}/meetings`}
            className="inline-flex w-fit items-center gap-1.5 text-label-md text-secondary-text transition-colors hover:text-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container/30"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Quay lại Lịch họp
          </Link>
        ) : null}
        <h1 className="text-headline-lg text-primary-text">
          Chi tiết cuộc họp
        </h1>
        <MeetingListError
          title="Không thể mở cuộc họp"
          message={
            groupId === null
              ? "Mã nhóm trên đường dẫn không hợp lệ."
              : "Mã cuộc họp trên đường dẫn không hợp lệ."
          }
          isNotFound
        />
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 pb-8">
      <Link
        href={`/groups/${groupId}/meetings`}
        className="inline-flex w-fit items-center gap-1.5 text-label-md text-secondary-text transition-colors hover:text-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container/30"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Quay lại Lịch họp
      </Link>

      <MeetingDetailContent
        key={`${groupId}-${meetingId}`}
        groupId={groupId}
        meetingId={meetingId}
      />
    </div>
  );
}

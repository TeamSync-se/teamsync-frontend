import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { CreateMeetingForm } from "@/features/meetings/components/create-meeting-form";
import { MeetingListError } from "@/features/meetings/components/meeting-list-error";
import { parseGroupId } from "@/features/meetings/format";

type CreateMeetingViewProps = {
  rawGroupId: string;
};

/** Giao diện màn hình 5.2 Tạo cuộc họp mới và đề xuất khung giờ. */
export function CreateMeetingView({ rawGroupId }: CreateMeetingViewProps) {
  const groupId = parseGroupId(rawGroupId);

  if (groupId === null) {
    return (
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
        <h1 className="text-headline-lg text-primary-text">
          Tạo cuộc họp mới
        </h1>
        <MeetingListError
          title="Không thể tạo cuộc họp"
          message="Mã nhóm trên đường dẫn không hợp lệ."
          isNotFound
        />
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 pb-8">
      <div className="flex flex-col gap-2">
        <Link
          href={`/groups/${groupId}/meetings`}
          className="inline-flex w-fit items-center gap-1.5 text-label-md text-secondary-text transition-colors hover:text-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container/30"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Quay lại Lịch họp
        </Link>
        <div className="flex flex-col gap-1">
          <h1 className="text-headline-lg text-primary-text">
            Tạo cuộc họp mới
          </h1>
          <p className="text-body-md text-secondary-text">
            Khởi tạo cuộc họp và đề xuất các khung giờ để các thành viên trong
            nhóm tham gia bình chọn.
          </p>
        </div>
      </div>

      <CreateMeetingForm key={groupId} groupId={groupId} />
    </div>
  );
}

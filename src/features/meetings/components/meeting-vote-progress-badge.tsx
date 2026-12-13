import { CheckCircle2, Users } from "lucide-react";
import { calculateConsensusPercent } from "@/features/meetings/format";

type MeetingVoteProgressBadgeProps = {
  totalVoted: number;
  totalInvited: number;
};

/** Thẻ tóm tắt tiến độ bình chọn (`totalVoted/totalInvited`) trong khối kết quả. */
export function MeetingVoteProgressBadge({
  totalVoted,
  totalInvited,
}: MeetingVoteProgressBadgeProps) {
  const isCompleted = totalInvited > 0 && totalVoted >= totalInvited;
  const percent = calculateConsensusPercent(totalVoted, totalInvited);

  const statusText =
    totalInvited === 0
      ? "Chưa có thành viên mời"
      : totalVoted === 0
        ? "Chưa có ai bình chọn"
        : isCompleted
          ? "Hoàn tất bình chọn"
          : `Đã bình chọn (${percent}%)`;

  return (
    <div
      className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 ${
        isCompleted
          ? "border-primary-fixed-dim bg-primary-subtle text-primary-container"
          : "border-border bg-background text-primary-text"
      }`}
    >
      {isCompleted ? (
        <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
      ) : (
        <Users
          className="size-4 shrink-0 text-secondary-text"
          aria-hidden="true"
        />
      )}
      <div className="flex flex-col">
        <span className="text-label-md font-semibold whitespace-nowrap">
          {totalVoted}/{totalInvited} thành viên
        </span>
        <span
          className={`text-label-sm whitespace-nowrap ${
            isCompleted ? "text-primary-container" : "text-secondary-text"
          }`}
        >
          {statusText}
        </span>
      </div>
    </div>
  );
}

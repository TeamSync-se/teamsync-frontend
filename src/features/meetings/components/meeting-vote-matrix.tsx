import { LayoutGrid } from "lucide-react";
import { Card } from "@/components/ui/card";
import { MeetingVoteCellBadge } from "@/features/meetings/components/meeting-vote-cell-badge";
import { MeetingVoteMatrixTable } from "@/features/meetings/components/meeting-vote-matrix-table";
import { MeetingVoteProgressBadge } from "@/features/meetings/components/meeting-vote-progress-badge";
import type { MeetingVotesSummary } from "@/features/meetings/types";

type MeetingVoteMatrixProps = {
  votes: MeetingVotesSummary;
  confirmedSlotId: number | null;
};

/** Khối ma trận kết quả bình chọn theo thành viên và khung giờ (màn hình 5.4). */
export function MeetingVoteMatrix({
  votes,
  confirmedSlotId,
}: MeetingVoteMatrixProps) {
  return (
    <Card className="flex min-w-0 flex-col gap-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-2">
          <LayoutGrid
            className="mt-0.5 size-5 shrink-0 text-primary-container"
            aria-hidden="true"
          />
          <div className="space-y-1">
            <h2 className="text-headline-sm text-primary-text">
              Ma trận kết quả bình chọn
            </h2>
            <p className="text-body-md text-secondary-text">
              Đối chiếu lựa chọn theo từng thành viên được mời và tỷ lệ đồng
              thuận từng khung giờ.
            </p>
          </div>
        </div>
        <MeetingVoteProgressBadge
          totalVoted={votes.totalVoted}
          totalInvited={votes.totalInvited}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-label-sm text-secondary-text">
        <div className="flex flex-wrap items-center gap-2">
          <span>Chú thích:</span>
          <MeetingVoteCellBadge state="available" />
          <MeetingVoteCellBadge state="busy" />
          <MeetingVoteCellBadge state="not_voted" />
        </div>
        {votes.timeSlots.length > 1 ? (
          <span className="sm:hidden">Cuộn ngang để xem thêm khung giờ</span>
        ) : null}
      </div>

      {votes.timeSlots.length === 0 ? (
        <p className="rounded-md border border-border bg-background px-4 py-6 text-center text-body-md text-secondary-text">
          Cuộc họp hiện chưa có khung giờ đề xuất nào để tổng hợp.
        </p>
      ) : votes.participants.length === 0 || votes.totalInvited === 0 ? (
        <p className="rounded-md border border-border bg-background px-4 py-6 text-center text-body-md text-secondary-text">
          Chưa có thành viên nào trong danh sách mời để tổng hợp kết quả.
        </p>
      ) : (
        <MeetingVoteMatrixTable
          votes={votes}
          confirmedSlotId={confirmedSlotId}
        />
      )}
    </Card>
  );
}

import { Award, CalendarCheck2, Clock } from "lucide-react";
import {
  calculateConsensusPercent,
  formatProposedSlot,
} from "@/features/meetings/format";
import type { TimeSlotVoteSummary } from "@/features/meetings/types";

type MeetingVoteSummaryCardProps = {
  slot: TimeSlotVoteSummary;
  slotIndex: number;
  totalInvited: number;
  isConfirmedSlot: boolean;
};

/** Thẻ tổng kết tỷ lệ đồng thuận và trạng thái gợi ý cho một khung giờ (chỉ đọc). */
export function MeetingVoteSummaryCard({
  slot,
  slotIndex,
  totalInvited,
  isConfirmedSlot,
}: MeetingVoteSummaryCardProps) {
  const display = formatProposedSlot(slot.startTime, slot.endTime);
  const percent = calculateConsensusPercent(slot.voteCount, totalInvited);
  const isHighlightedSuggested = slot.isSuggested && slot.voteCount > 0;

  return (
    <div
      className={`flex flex-col justify-between gap-3 rounded-lg border p-4 ${
        isHighlightedSuggested
          ? "border-primary-fixed-dim bg-primary-subtle/40"
          : "border-border bg-surface"
      }`}
    >
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-label-md font-semibold text-primary-text">
            Khung giờ {slotIndex + 1}
          </span>
          {isConfirmedSlot ? (
            <span className="inline-flex items-center gap-1 rounded-md bg-primary-container px-2 py-0.5 text-label-sm text-on-primary">
              <CalendarCheck2 className="size-3.5 shrink-0" aria-hidden="true" />
              Đã chốt chính thức
            </span>
          ) : null}
        </div>

        <div className="space-y-1">
          <p className="text-body-md font-medium text-primary-text">
            {display
              ? `${display.weekdayLabel}, ${display.dateText}`
              : slot.startTime}
          </p>
          <p className="flex items-center gap-1.5 text-body-md text-secondary-text">
            <Clock className="size-3.5 shrink-0" aria-hidden="true" />
            <span>
              {display
                ? `${display.timeRangeText} • ${display.durationMinutes} phút`
                : `${slot.startTime} — ${slot.endTime}`}
            </span>
          </p>
        </div>
      </div>

      <div className="space-y-2 border-t border-border pt-3">
        <div className="flex items-center justify-between gap-2 text-label-sm">
          <span className="text-secondary-text">Tỷ lệ đồng thuận</span>
          <span
            className={
              isHighlightedSuggested
                ? "font-semibold text-primary-container"
                : "font-medium text-primary-text"
            }
          >
            {slot.voteCount}/{totalInvited} ({percent}%)
          </span>
        </div>

        <div
          role="progressbar"
          aria-label={`Tỷ lệ đồng thuận Khung giờ ${slotIndex + 1}`}
          aria-valuenow={percent}
          aria-valuemin={0}
          aria-valuemax={100}
          className="h-2 w-full overflow-hidden rounded-md bg-surface-container"
        >
          <div
            className={`h-full rounded-md transition-all ${
              isHighlightedSuggested ? "bg-primary-container" : "bg-secondary/60"
            }`}
            style={{ width: `${percent}%` }}
          />
        </div>

        {isHighlightedSuggested ? (
          <div className="inline-flex w-fit items-center gap-1.5 rounded-md border border-primary-fixed-dim bg-primary-subtle px-2 py-1 text-label-sm text-primary-container">
            <Award className="size-3.5 shrink-0" aria-hidden="true" />
            <span>Gợi ý phù hợp nhất · {slot.voteCount} phiếu</span>
          </div>
        ) : null}

        <p className="text-label-sm text-secondary-text">
          {slot.voters.length > 0
            ? `Có thể: ${slot.voters.map((voter) => voter.fullName).join(", ")}`
            : "Chưa có thành viên nào chọn khung giờ này"}
        </p>
      </div>
    </div>
  );
}

"use client";

import { Award, Clock } from "lucide-react";
import {
  calculateConsensusPercent,
  formatProposedSlot,
} from "@/features/meetings/format";
import type {
  MeetingTimeSlot,
  TimeSlotVoteSummary,
} from "@/features/meetings/types";

type MeetingConfirmSlotCardProps = {
  slot: MeetingTimeSlot;
  slotIndex: number;
  voteSlot?: TimeSlotVoteSummary;
  totalInvited: number;
  selected: boolean;
  isExpired: boolean;
  disabled: boolean;
  onSelect: (slotId: number) => void;
};

/** Thẻ radio chọn 1 khung giờ chính thức để chốt lịch (màn hình 5.4, tuân thủ QĐ07). */
export function MeetingConfirmSlotCard({
  slot,
  slotIndex,
  voteSlot,
  totalInvited,
  selected,
  isExpired,
  disabled,
  onSelect,
}: MeetingConfirmSlotCardProps) {
  const display = formatProposedSlot(slot.startTime, slot.endTime);
  const voteCount = voteSlot?.voteCount ?? 0;
  const percent = calculateConsensusPercent(voteCount, totalInvited);
  const isSuggested = Boolean(voteSlot?.isSuggested && voteCount > 0);
  const cardClass = isExpired
    ? "cursor-not-allowed border-border bg-background opacity-60"
    : selected
      ? "cursor-pointer border-primary-container bg-primary-subtle/60"
      : isSuggested
        ? "cursor-pointer border-primary-fixed-dim bg-primary-subtle/25 hover:bg-primary-subtle/45"
        : "cursor-pointer border-border bg-surface hover:bg-background";

  return (
    <label
      className={`flex flex-col justify-between gap-3 rounded-lg border p-4 transition-colors focus-within:ring-2 focus-within:ring-primary-container/30 ${cardClass}`}
    >
      <input
        type="radio"
        name="confirmedSlotId"
        className="sr-only"
        checked={selected}
        disabled={disabled || isExpired}
        onChange={() => onSelect(slot.id)}
      />
      <div className="space-y-2">
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-label-md font-semibold text-primary-text">
              Khung giờ {slotIndex + 1}
            </span>
            {isExpired ? (
              <span className="rounded-md border border-border bg-surface-container px-2 py-0.5 text-label-sm text-secondary-text">
                Đã kết thúc
              </span>
            ) : null}
          </div>
          <span
            aria-hidden="true"
            className={`mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border ${
              selected && !isExpired
                ? "border-primary-container bg-primary-container"
                : "border-outline-variant bg-surface"
            }`}
          >
            {selected && !isExpired ? (
              <span className="size-2 rounded-full bg-on-primary" />
            ) : null}
          </span>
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

      {voteSlot ? (
        <div className="space-y-2 border-t border-border pt-3">
          <div className="flex items-center justify-between gap-2 text-label-sm">
            <span className="text-secondary-text">Tỷ lệ đồng thuận</span>
            <span className="font-medium text-primary-text">
              {voteCount}/{totalInvited} ({percent}%)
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
                isSuggested ? "bg-primary-container" : "bg-secondary/60"
              }`}
              style={{ width: `${percent}%` }}
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            {isSuggested ? (
              <span className="inline-flex items-center gap-1 rounded-md border border-primary-fixed-dim bg-primary-subtle px-2 py-0.5 text-label-sm text-primary-container">
                <Award className="size-3.5 shrink-0" aria-hidden="true" />
                Gợi ý · {voteCount} phiếu
              </span>
            ) : (
              <span className="text-label-sm text-secondary-text">
                {voteSlot.voters.length > 0
                  ? `${voteSlot.voters.length} người có thể`
                  : "0 phiếu bình chọn"}
              </span>
            )}
            {selected && !isExpired ? (
              <span className="text-label-sm font-semibold text-primary-container">
                Đang chọn
              </span>
            ) : null}
          </div>
        </div>
      ) : selected && !isExpired ? (
        <div className="border-t border-border pt-2 text-right text-label-sm font-semibold text-primary-container">
          Đang chọn
        </div>
      ) : null}
    </label>
  );
}

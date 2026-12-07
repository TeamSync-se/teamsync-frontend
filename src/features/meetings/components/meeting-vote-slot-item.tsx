"use client";

import { Check, Clock } from "lucide-react";
import { formatProposedSlot } from "@/features/meetings/format";
import type { MeetingTimeSlot } from "@/features/meetings/types";

type MeetingVoteSlotItemProps = {
  slot: MeetingTimeSlot;
  checked?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  isConfirmedSlot?: boolean;
  onToggle?: (slotId: number) => void;
};

/** Thẻ hiển thị một khung giờ đề xuất để chọn bình chọn hoặc xem chỉ đọc. */
export function MeetingVoteSlotItem({
  slot,
  checked = false,
  disabled = false,
  readOnly = false,
  isConfirmedSlot = false,
  onToggle,
}: MeetingVoteSlotItemProps) {
  const display = formatProposedSlot(slot.startTime, slot.endTime);

  const containerClass = readOnly
    ? isConfirmedSlot
      ? "border-primary-fixed-dim bg-primary-subtle"
      : "border-border bg-background"
    : checked
      ? "border-primary-fixed-dim bg-primary-subtle"
      : "border-border bg-surface hover:bg-background";

  const content = (
    <div className="flex flex-1 items-center justify-between gap-3">
      <div className="flex min-w-0 flex-1 items-start gap-3">
        {!readOnly ? (
          <span
            aria-hidden="true"
            className={`mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
              checked
                ? "border-primary-container bg-primary-container text-on-primary"
                : "border-outline-variant bg-surface"
            }`}
          >
            {checked ? <Check className="size-3.5" /> : null}
          </span>
        ) : null}

        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-label-md font-semibold text-primary-text">
              {display
                ? `${display.weekdayLabel}, ${display.dateText}`
                : slot.startTime}
            </span>
            {display ? (
              <span
                className={`rounded-md border px-2 py-0.5 text-label-sm ${
                  checked || isConfirmedSlot
                    ? "border-primary-fixed-dim bg-surface text-primary-container"
                    : "border-border bg-background text-secondary-text"
                }`}
              >
                {display.periodLabel}
              </span>
            ) : null}
            {readOnly && isConfirmedSlot ? (
              <span className="rounded-md bg-primary-container px-2 py-0.5 text-label-sm text-on-primary">
                Khung giờ đã chốt
              </span>
            ) : null}
          </div>

          <div className="flex items-center gap-1.5 text-body-md text-secondary-text">
            <Clock className="size-3.5 shrink-0" aria-hidden="true" />
            <span>
              {display
                ? `${display.timeRangeText} • ${display.durationMinutes} phút`
                : `${slot.startTime} — ${slot.endTime}`}
            </span>
          </div>
        </div>
      </div>

      {!readOnly ? (
        <span
          aria-hidden="true"
          className={`hidden shrink-0 items-center gap-1 text-label-sm sm:inline-flex ${
            checked ? "text-primary-container" : "text-secondary-text"
          }`}
        >
          {checked ? (
            <>
              <Check className="size-3.5" />
              Đã chọn
            </>
          ) : (
            "Chưa chọn"
          )}
        </span>
      ) : null}
    </div>
  );

  if (readOnly) {
    return (
      <div className={`rounded-lg border p-4 ${containerClass}`}>{content}</div>
    );
  }

  return (
    <label
      className={`flex rounded-lg border p-4 transition-colors focus-within:ring-2 focus-within:ring-primary-container/30 ${
        disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer"
      } ${containerClass}`}
    >
      <input
        type="checkbox"
        className="sr-only"
        checked={checked}
        disabled={disabled}
        onChange={() => onToggle?.(slot.id)}
      />
      {content}
    </label>
  );
}

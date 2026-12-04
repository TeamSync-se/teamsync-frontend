"use client";

import { ArrowRight, Calendar, Clock, Trash2 } from "lucide-react";
import type { FieldErrors, UseFormRegister } from "react-hook-form";
import type { CreateMeetingFormValues } from "@/features/meetings/create-meeting-schema";

type MeetingTimeSlotRowProps = {
  index: number;
  canRemove: boolean;
  disabled?: boolean;
  register: UseFormRegister<CreateMeetingFormValues>;
  errors: FieldErrors<CreateMeetingFormValues>;
  onRemove: () => void;
};

const SLOT_INPUT_BASE =
  "h-10 w-full rounded-md border bg-surface pl-9 pr-2.5 text-body-md text-primary-text focus:outline-none focus:ring-2 focus:ring-primary-container/30 disabled:bg-background";

function inputBorderClass(hasError: boolean): string {
  return hasError
    ? "border-error"
    : "border-border focus:border-primary-container";
}

/** Một dòng nhập ngày, giờ bắt đầu và giờ kết thúc của khung giờ đề xuất. */
export function MeetingTimeSlotRow({
  index,
  canRemove,
  disabled = false,
  register,
  errors,
  onRemove,
}: MeetingTimeSlotRowProps) {
  const slotErrors = errors.timeSlots?.[index];
  const dateError = slotErrors?.date?.message;
  const startError = slotErrors?.startTime?.message;
  const endError = slotErrors?.endTime?.message;

  return (
    <div className="relative flex flex-col gap-3 rounded-lg border border-border bg-surface-container-low p-3.5 md:flex-row md:items-start">
      <div className="flex items-center gap-2.5 pr-10 md:min-w-36 md:pt-2 md:pr-0">
        <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-primary-subtle text-label-sm font-semibold text-primary-container">
          {index + 1}
        </span>
        <span className="text-label-md text-primary-text">
          Khung giờ {index + 1}
        </span>
      </div>

      <div className="grid flex-1 grid-cols-1 gap-2.5 sm:grid-cols-3">
        <div className="flex flex-col gap-1">
          <div className="relative">
            <Calendar
              className="pointer-events-none absolute top-3 left-3 size-4 text-secondary-text"
              aria-hidden="true"
            />
            <input
              type="date"
              aria-label={`Ngày khung giờ ${index + 1}`}
              aria-invalid={dateError ? true : undefined}
              disabled={disabled}
              className={`${SLOT_INPUT_BASE} ${inputBorderClass(Boolean(dateError))}`}
              {...register(`timeSlots.${index}.date`)}
            />
          </div>
          {dateError ? (
            <p className="text-label-sm text-error">{dateError}</p>
          ) : null}
        </div>

        <div className="flex flex-col gap-1">
          <div className="relative">
            <Clock
              className="pointer-events-none absolute top-3 left-3 size-4 text-secondary-text"
              aria-hidden="true"
            />
            <input
              type="time"
              aria-label={`Giờ bắt đầu khung giờ ${index + 1}`}
              aria-invalid={startError ? true : undefined}
              disabled={disabled}
              className={`${SLOT_INPUT_BASE} ${inputBorderClass(Boolean(startError))}`}
              {...register(`timeSlots.${index}.startTime`)}
            />
          </div>
          {startError ? (
            <p className="text-label-sm text-error">{startError}</p>
          ) : null}
        </div>

        <div className="flex flex-col gap-1">
          <div className="relative">
            <ArrowRight
              className="pointer-events-none absolute top-3 left-3 size-4 text-secondary-text"
              aria-hidden="true"
            />
            <input
              type="time"
              aria-label={`Giờ kết thúc khung giờ ${index + 1}`}
              aria-invalid={endError ? true : undefined}
              disabled={disabled}
              className={`${SLOT_INPUT_BASE} ${inputBorderClass(Boolean(endError))}`}
              {...register(`timeSlots.${index}.endTime`)}
            />
          </div>
          {endError ? (
            <p className="text-label-sm text-error">{endError}</p>
          ) : null}
        </div>
      </div>

      <button
        type="button"
        disabled={!canRemove || disabled}
        onClick={onRemove}
        aria-label={`Xóa khung giờ ${index + 1}`}
        title={
          canRemove ? "Xóa khung giờ" : "Cần giữ ít nhất 1 khung giờ đề xuất"
        }
        className="absolute top-2.5 right-2.5 inline-flex size-9 shrink-0 items-center justify-center rounded-md text-secondary-text transition-colors hover:bg-error-container hover:text-error focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container/30 disabled:cursor-not-allowed disabled:opacity-40 md:static md:size-10"
      >
        <Trash2 className="size-4" aria-hidden="true" />
      </button>
    </div>
  );
}

"use client";

import { Plus } from "lucide-react";
import {
  useFieldArray,
  type Control,
  type FieldErrors,
  type UseFormGetValues,
  type UseFormRegister,
} from "react-hook-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { MeetingTimeSlotRow } from "@/features/meetings/components/meeting-time-slot-row";
import {
  MAX_MEETING_TIME_SLOTS,
  type CreateMeetingFormValues,
  type TimeSlotFormValue,
} from "@/features/meetings/create-meeting-schema";
import { getVietnamDateOffset } from "@/features/meetings/format";

type MeetingTimeSlotsFieldProps = {
  control: Control<CreateMeetingFormValues>;
  register: UseFormRegister<CreateMeetingFormValues>;
  getValues: UseFormGetValues<CreateMeetingFormValues>;
  errors: FieldErrors<CreateMeetingFormValues>;
  serverError?: string | null;
  disabled?: boolean;
};

function shiftDateByOneDay(rawDate: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(rawDate.trim());
  if (!match) return getVietnamDateOffset(1);
  const shifted = new Date(
    Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]) + 1),
  );
  const y = String(shifted.getUTCFullYear()).padStart(4, "0");
  const m = String(shifted.getUTCMonth() + 1).padStart(2, "0");
  const d = String(shifted.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function buildNextSuggestedSlot(
  lastSlot: TimeSlotFormValue | undefined,
): TimeSlotFormValue {
  if (!lastSlot) {
    return {
      date: getVietnamDateOffset(1),
      startTime: "09:00",
      endTime: "10:00",
    };
  }
  const endHourMatch = /^(\d{2}):\d{2}$/.exec(lastSlot.endTime.trim());
  const endHour = endHourMatch ? Number(endHourMatch[1]) : 10;
  if (endHour <= 17) {
    const startHour = Math.max(9, endHour + 1);
    const nextEndHour = Math.min(23, startHour + 1);
    return {
      date: lastSlot.date || getVietnamDateOffset(1),
      startTime: `${String(startHour).padStart(2, "0")}:00`,
      endTime: `${String(nextEndHour).padStart(2, "0")}:00`,
    };
  }
  return {
    date: shiftDateByOneDay(lastSlot.date),
    startTime: "09:00",
    endTime: "10:00",
  };
}

/** Khối danh sách khung giờ đề xuất (từ 1 đến 20 khung giờ). */
export function MeetingTimeSlotsField({
  control,
  register,
  getValues,
  errors,
  serverError,
  disabled = false,
}: MeetingTimeSlotsFieldProps) {
  const { fields, append, remove } = useFieldArray({
    control,
    name: "timeSlots",
  });

  const arrayLevelError =
    errors.timeSlots?.root?.message ?? errors.timeSlots?.message;
  const canAddMore = fields.length < MAX_MEETING_TIME_SLOTS;

  const handleAddSlot = () => {
    if (!canAddMore) return;
    const currentSlots = getValues("timeSlots");
    append(buildNextSuggestedSlot(currentSlots[currentSlots.length - 1]));
  };

  return (
    <Card className="flex flex-col gap-4">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-headline-sm text-primary-text">
            Khung giờ đề xuất
          </h2>
          <p className="mt-0.5 text-label-sm text-secondary-text">
            Đề xuất từ 1 đến {MAX_MEETING_TIME_SLOTS} khung giờ theo múi giờ
            Việt Nam (GMT+7).
          </p>
        </div>
        <Badge tone="info">
          Bình chọn đa khung giờ ({fields.length}/{MAX_MEETING_TIME_SLOTS})
        </Badge>
      </div>

      {serverError || arrayLevelError ? (
        <p
          role="alert"
          className="rounded-md border border-error-container bg-error-container px-3 py-2 text-label-sm text-on-error-container"
        >
          {serverError ?? arrayLevelError}
        </p>
      ) : null}

      <div className="flex flex-col gap-3">
        {fields.map((field, index) => (
          <MeetingTimeSlotRow
            key={field.id}
            index={index}
            canRemove={fields.length > 1}
            disabled={disabled}
            register={register}
            errors={errors}
            onRemove={() => remove(index)}
          />
        ))}
      </div>

      <Button
        variant="secondary"
        disabled={!canAddMore || disabled}
        onClick={handleAddSlot}
        className="w-full"
      >
        <Plus className="size-4" aria-hidden="true" />
        {canAddMore
          ? "Thêm khung giờ"
          : `Đã đạt tối đa ${MAX_MEETING_TIME_SLOTS} khung giờ`}
      </Button>
    </Card>
  );
}

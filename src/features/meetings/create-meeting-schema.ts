import { z } from "zod";
import {
  buildVietnamIsoDateTime,
  isValidExternalMeetingUrl,
} from "@/features/meetings/format";
import type { CreateMeetingInput } from "@/features/meetings/types";

export const MAX_MEETING_TITLE_LENGTH = 200;
export const MAX_MEETING_DESCRIPTION_LENGTH = 2000;
export const MAX_MEETING_EXTERNAL_LINK_LENGTH = 500;
export const MAX_MEETING_TIME_SLOTS = 20;

const timeSlotFormSchema = z.object({
  date: z.string(),
  startTime: z.string(),
  endTime: z.string(),
});

export const createMeetingFormSchema = z.object({
  title: z
    .string()
    .refine(
      (value) => value.trim().length > 0,
      "Tiêu đề cuộc họp không được để trống",
    )
    .refine(
      (value) => value.trim().length <= MAX_MEETING_TITLE_LENGTH,
      `Tiêu đề cuộc họp tối đa ${MAX_MEETING_TITLE_LENGTH} ký tự`,
    ),
  description: z
    .string()
    .refine(
      (value) => value.trim().length <= MAX_MEETING_DESCRIPTION_LENGTH,
      `Mô tả cuộc họp tối đa ${MAX_MEETING_DESCRIPTION_LENGTH} ký tự`,
    ),
  externalLink: z.string().superRefine((value, ctx) => {
    const trimmed = value.trim();
    if (trimmed === "") return;
    if (trimmed.length > MAX_MEETING_EXTERNAL_LINK_LENGTH) {
      ctx.addIssue({
        code: "custom",
        message: `Liên kết họp trực tuyến tối đa ${MAX_MEETING_EXTERNAL_LINK_LENGTH} ký tự`,
      });
      return;
    }
    if (!isValidExternalMeetingUrl(trimmed)) {
      ctx.addIssue({
        code: "custom",
        message:
          "Liên kết họp trực tuyến phải là URL bắt đầu bằng http:// hoặc https://",
      });
    }
  }),
  timeSlots: z
    .array(timeSlotFormSchema)
    .min(1, "Phải đề xuất ít nhất 1 khung giờ họp")
    .max(
      MAX_MEETING_TIME_SLOTS,
      `Tối đa ${MAX_MEETING_TIME_SLOTS} khung giờ đề xuất`,
    )
    .superRefine((slots, ctx) => {
      const seenRanges = new Set<string>();
      const nowMs = Date.now();

      slots.forEach((slot, index) => {
        if (slot.date.trim() === "") {
          ctx.addIssue({
            code: "custom",
            path: [index, "date"],
            message: "Vui lòng chọn ngày họp",
          });
        }
        if (slot.startTime.trim() === "") {
          ctx.addIssue({
            code: "custom",
            path: [index, "startTime"],
            message: "Thời gian bắt đầu không được để trống",
          });
        }
        if (slot.endTime.trim() === "") {
          ctx.addIssue({
            code: "custom",
            path: [index, "endTime"],
            message: "Thời gian kết thúc không được để trống",
          });
        }

        if (
          slot.date.trim() === "" ||
          slot.startTime.trim() === "" ||
          slot.endTime.trim() === ""
        ) {
          return;
        }

        const startIso = buildVietnamIsoDateTime(slot.date, slot.startTime);
        if (!startIso) {
          ctx.addIssue({
            code: "custom",
            path: [index, "startTime"],
            message: "Ngày hoặc giờ bắt đầu không hợp lệ",
          });
          return;
        }

        const endIso = buildVietnamIsoDateTime(slot.date, slot.endTime);
        if (!endIso) {
          ctx.addIssue({
            code: "custom",
            path: [index, "endTime"],
            message: "Ngày hoặc giờ kết thúc không hợp lệ",
          });
          return;
        }

        const startMs = Date.parse(startIso);
        const endMs = Date.parse(endIso);
        if (endMs <= startMs) {
          ctx.addIssue({
            code: "custom",
            path: [index, "endTime"],
            message: "Thời gian kết thúc phải sau thời gian bắt đầu",
          });
          return;
        }

        if (startMs <= nowMs) {
          ctx.addIssue({
            code: "custom",
            path: [index, "startTime"],
            message: "Thời gian bắt đầu phải nằm trong tương lai",
          });
          return;
        }

        const slotKey = `${startMs}|${endMs}`;
        if (seenRanges.has(slotKey)) {
          ctx.addIssue({
            code: "custom",
            path: [index, "startTime"],
            message: "Khung giờ này bị trùng với một khung giờ khác",
          });
          return;
        }

        seenRanges.add(slotKey);
      });
    }),
});

export type TimeSlotFormValue = z.infer<typeof timeSlotFormSchema>;
export type CreateMeetingFormValues = z.infer<typeof createMeetingFormSchema>;

/** Chuyển dữ liệu biểu mẫu sang payload chuẩn hợp đồng `POST /api/groups/{groupId}/meetings`. */
export function toCreateMeetingInput(
  values: CreateMeetingFormValues,
  invitedUserIds: number[],
): CreateMeetingInput {
  const trimmedDescription = values.description.trim();
  const trimmedLink = values.externalLink.trim();

  return {
    title: values.title.trim(),
    description: trimmedDescription === "" ? null : trimmedDescription,
    externalLink: trimmedLink === "" ? null : trimmedLink,
    invitedUserIds,
    timeSlots: values.timeSlots.map((slot) => {
      const startIso = buildVietnamIsoDateTime(slot.date, slot.startTime);
      const endIso = buildVietnamIsoDateTime(slot.date, slot.endTime);
      if (!startIso || !endIso) {
        throw new Error("Khung giờ đề xuất không hợp lệ.");
      }
      return {
        startTime: startIso,
        endTime: endIso,
      };
    }),
  };
}

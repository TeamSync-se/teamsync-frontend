"use client";

import type { FieldErrors, UseFormRegister } from "react-hook-form";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { CreateMeetingFormValues } from "@/features/meetings/create-meeting-schema";

type MeetingGeneralFieldsProps = {
  register: UseFormRegister<CreateMeetingFormValues>;
  errors: FieldErrors<CreateMeetingFormValues>;
  disabled?: boolean;
};

/** Khối nhập tiêu đề, mô tả và liên kết họp dự kiến trên màn hình 5.2. */
export function MeetingGeneralFields({
  register,
  errors,
  disabled = false,
}: MeetingGeneralFieldsProps) {
  return (
    <Card className="flex flex-col gap-5">
      <div className="flex flex-col gap-1">
        <label
          htmlFor="meeting-title"
          className="text-label-md text-primary-text"
        >
          Nội dung cuộc họp <span className="text-error">*</span>
        </label>
        <Input
          id="meeting-title"
          type="text"
          placeholder="Ví dụ: Họp kiểm tra tiến độ sprint 2 & rà soát tài liệu SRS"
          disabled={disabled}
          error={errors.title?.message}
          {...register("title")}
        />
      </div>

      <Textarea
        id="meeting-description"
        label="Mô tả chi tiết / Ghi chú"
        rows={3}
        placeholder="Nêu rõ mục tiêu cần đạt, tài liệu cần chuẩn bị trước hoặc ghi chú phát biểu..."
        disabled={disabled}
        error={errors.description?.message}
        {...register("description")}
      />

      <div className="flex flex-col gap-1">
        <Input
          id="meeting-external-link"
          type="text"
          inputMode="url"
          label="Liên kết họp dự kiến (tùy chọn)"
          placeholder="https://meet.google.com/abc-defg-hij"
          disabled={disabled}
          error={errors.externalLink?.message}
          {...register("externalLink")}
        />
        <p className="text-label-sm text-secondary-text">
          Hỗ trợ liên kết bắt đầu bằng http:// hoặc https:// (Google Meet,
          Zoom, Teams...). Có thể bổ sung hoặc thay đổi khi chốt lịch.
        </p>
      </div>
    </Card>
  );
}

"use client";

import { Input } from "@/components/ui/input";

type MeetingConfirmLinkFieldProps = {
  value: string;
  disabled: boolean;
  error: string | null;
  onChange: (value: string) => void;
};

/** Ô nhập liên kết phòng họp trực tuyến trong khối chốt lịch (màn hình 5.4). */
export function MeetingConfirmLinkField({
  value,
  disabled,
  error,
  onChange,
}: MeetingConfirmLinkFieldProps) {
  return (
    <div className="rounded-lg border border-border bg-background p-4">
      <Input
        id="confirm-external-link"
        type="text"
        inputMode="url"
        label="Liên kết phòng họp trực tuyến (Google Meet, Zoom, Microsoft Teams...)"
        placeholder="https://meet.google.com/cnpm-progress-sync"
        value={value}
        disabled={disabled}
        error={error ?? undefined}
        onChange={(event) => onChange(event.target.value)}
      />
      <p className="mt-1.5 text-label-sm text-secondary-text">
        Giữ nguyên nếu không thay đổi, nhập URL mới để cập nhật hoặc xóa trắng
        để bỏ liên kết phòng họp.
      </p>
    </div>
  );
}

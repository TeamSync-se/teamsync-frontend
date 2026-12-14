"use client";

import { Card } from "@/components/ui/card";
import { MeetingRefreshErrorBanner } from "@/features/meetings/components/meeting-refresh-error-banner";
import { ApiError } from "@/lib/api-client";

type MeetingConfirmAccessStateProps = {
  isPending: boolean;
  error: unknown;
  isRetrying: boolean;
  onRetry: () => void;
};

/** Hiển thị trạng thái đang kiểm tra quyền hoặc lỗi kèm nút thử lại ở vị trí khối chốt lịch (5.4). */
export function MeetingConfirmAccessState({
  isPending,
  error,
  isRetrying,
  onRetry,
}: MeetingConfirmAccessStateProps) {
  if (isPending) {
    return (
      <Card
        aria-busy="true"
        aria-label="Đang kiểm tra quyền chốt lịch"
        className="animate-pulse space-y-4"
      >
        <div className="space-y-2">
          <div className="h-5 w-56 max-w-full rounded-md bg-surface-container" />
          <div className="h-4 w-72 max-w-full rounded-md bg-surface-container" />
        </div>
        <div className="h-12 rounded-md bg-surface-container" />
      </Card>
    );
  }

  if (error) {
    const detail =
      error instanceof ApiError
        ? error.message
        : "Vui lòng kiểm tra kết nối mạng và thử lại.";
    return (
      <MeetingRefreshErrorBanner
        message={`Không tải được quyền chốt lịch họp. ${detail}`}
        isRetrying={isRetrying}
        onRetry={onRetry}
      />
    );
  }

  return null;
}

"use client";

import { AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

type MeetingRefreshErrorBannerProps = {
  message: string;
  isRetrying: boolean;
  onRetry: () => void;
};

/** Banner cảnh báo lỗi kèm nút thử lại dùng khi làm mới hoặc tải quyền thất bại. */
export function MeetingRefreshErrorBanner({
  message,
  isRetrying,
  onRetry,
}: MeetingRefreshErrorBannerProps) {
  return (
    <div
      role="alert"
      className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-error-container bg-error-container/40 px-4 py-3 text-body-md text-on-error-container"
    >
      <div className="flex items-center gap-2">
        <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
        <span>{message}</span>
      </div>
      <Button variant="secondary" disabled={isRetrying} onClick={onRetry}>
        {isRetrying ? "Đang thử lại..." : "Thử lại"}
      </Button>
    </div>
  );
}

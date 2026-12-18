"use client";

import { Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/lib/api-client";
import { errorMessage } from "@/lib/form-errors";

const AI_UNAVAILABLE_MESSAGE = "Dịch vụ AI đang không phản hồi, vui lòng thử lại sau";

type AiSummaryErrorProps = {
  error: unknown;
  onRetry: () => void;
};

/** Lỗi mạng hoặc lỗi máy chủ (500, 502, 503): gọi lại được. */
function isRetryable(error: unknown): boolean {
  return !(error instanceof ApiError) || error.status === 0 || error.status >= 500;
}

/**
 * Báo lỗi của API tóm tắt theo `code`. `404` không hiện ở đây: khung tóm tắt đóng
 * và màn đang mở tải lại dữ liệu.
 */
export function AiSummaryError({ error, onRetry }: AiSummaryErrorProps) {
  if (error instanceof ApiError && error.code === "INSUFFICIENT_CONTENT") {
    return (
      <div className="flex items-start gap-2 rounded-lg border border-border bg-background p-3 text-body-md text-primary-text">
        <Info className="mt-0.5 size-4 shrink-0 text-secondary-text" aria-hidden="true" />
        <div className="flex flex-col gap-1">
          <p>{error.message}</p>
          <p className="text-secondary-text">
            Hãy chọn nhiều tin nhắn hơn hoặc khoảng thời gian rộng hơn rồi bấm &quot;Tóm tắt&quot;.
          </p>
        </div>
      </div>
    );
  }

  if (!isRetryable(error)) {
    return (
      <p role="alert" className="rounded-lg border border-error-container p-3 text-body-md text-error">
        {errorMessage(error)}
      </p>
    );
  }

  // Không có body lỗi (mất mạng, backend không trả problem+json): dùng câu báo riêng của AI.
  const message =
    error instanceof ApiError && error.code === null ? AI_UNAVAILABLE_MESSAGE : errorMessage(error);

  return (
    <div className="flex flex-col items-start gap-3 rounded-lg border border-error-container p-3">
      <p role="alert" className="text-body-md text-error">
        {message}
      </p>
      <Button variant="secondary" onClick={onRetry}>
        Thử lại
      </Button>
    </div>
  );
}

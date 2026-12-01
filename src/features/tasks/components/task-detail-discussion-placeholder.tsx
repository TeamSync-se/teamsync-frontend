import { MessageSquare, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

/** Khung xương đang tải cho màn hình chi tiết nhiệm vụ (6.2). */
export function TaskDetailSkeleton() {
  return (
    <div
      className="grid gap-gutter lg:grid-cols-12"
      aria-busy="true"
      aria-label="Đang tải chi tiết nhiệm vụ"
    >
      <Card className="flex flex-col gap-4 p-5 lg:col-span-7">
        <div className="h-7 w-3/4 animate-pulse rounded-md bg-surface-container" />
        <div className="h-24 w-full animate-pulse rounded-md bg-surface-container" />
        <div className="grid gap-4 rounded-lg bg-surface-container-low p-4 sm:grid-cols-2">
          <div className="h-12 animate-pulse rounded-md bg-surface-container" />
          <div className="h-12 animate-pulse rounded-md bg-surface-container" />
          <div className="h-12 animate-pulse rounded-md bg-surface-container" />
          <div className="h-12 animate-pulse rounded-md bg-surface-container" />
        </div>
      </Card>
      <Card className="flex flex-col gap-3 p-5 lg:col-span-5">
        <div className="h-6 w-48 animate-pulse rounded-md bg-surface-container" />
        <div className="h-36 w-full animate-pulse rounded-md bg-surface-container" />
      </Card>
    </div>
  );
}

/**
 * Khung cột phải của màn hình 6.2 cho phần thảo luận & AI tóm tắt (FE #15, #16).
 * Không dựng nút Gửi/AI bấm giả khi các tính năng đó chưa được tích hợp.
 */
export function TaskDetailDiscussionPlaceholder() {
  return (
    <Card className="flex flex-col gap-4 p-5 lg:col-span-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
        <div className="flex items-center gap-2">
          <MessageSquare className="size-5 text-secondary-text" aria-hidden="true" />
          <h2 className="text-headline-sm text-primary-text">
            Thảo luận nhiệm vụ
          </h2>
        </div>
        <Badge tone="neutral">
          <span className="inline-flex items-center gap-1">
            <Sparkles className="size-3.5" aria-hidden="true" />
            AI tóm tắt · Chờ #15, #16
          </span>
        </Badge>
      </div>

      <div className="flex flex-col gap-2 rounded-lg border border-border bg-surface-container-low p-4 text-body-md text-secondary-text">
        <p className="font-medium text-primary-text">
          Khu vực trao đổi theo luồng và tóm tắt AI chưa được mở.
        </p>
        <p>
          Phần bình luận gắn với nhiệm vụ (FE #15) và AI tóm tắt nội dung trao
          đổi (FE #16) sẽ tích hợp vào khung này ở giai đoạn tiếp theo.
        </p>
      </div>
    </Card>
  );
}

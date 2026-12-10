import { Card } from "@/components/ui/card";

/** Khung xương hiển thị trong lúc tải ma trận kết quả và gợi ý khung giờ (màn hình 5.4). */
export function MeetingVoteResultsSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Đang tải kết quả bình chọn cuộc họp"
      className="flex flex-col gap-6"
    >
      <Card className="animate-pulse space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-2">
            <div className="h-5 w-56 max-w-full rounded-md bg-surface-container" />
            <div className="h-4 w-72 max-w-full rounded-md bg-surface-container" />
          </div>
          <div className="h-12 w-40 rounded-lg bg-surface-container" />
        </div>
        <div className="space-y-2.5">
          <div className="h-10 rounded-md bg-surface-container" />
          <div className="h-12 rounded-md bg-surface-container" />
          <div className="h-12 rounded-md bg-surface-container" />
          <div className="h-12 rounded-md bg-surface-container" />
        </div>
      </Card>

      <Card className="animate-pulse space-y-4">
        <div className="h-5 w-60 max-w-full rounded-md bg-surface-container" />
        <div className="h-12 rounded-md bg-surface-container" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="h-36 rounded-lg bg-surface-container" />
          <div className="h-36 rounded-lg bg-surface-container" />
          <div className="h-36 rounded-lg bg-surface-container" />
        </div>
      </Card>
    </div>
  );
}

/** Khung xương hiển thị trong lúc tải chi tiết và dữ liệu bình chọn cuộc họp. */
export function MeetingDetailSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Đang tải chi tiết cuộc họp"
      className="flex flex-col gap-6"
    >
      <Card className="animate-pulse space-y-4">
        <div className="h-4 w-44 rounded-md bg-surface-container" />
        <div className="flex flex-wrap items-center gap-3">
          <div className="h-8 w-72 max-w-full rounded-md bg-surface-container" />
          <div className="h-6 w-28 rounded-md bg-surface-container" />
        </div>
        <div className="h-4 w-full max-w-2xl rounded-md bg-surface-container" />
        <div className="grid grid-cols-1 gap-4 border-t border-border pt-4 sm:grid-cols-2">
          <div className="h-12 rounded-md bg-surface-container" />
          <div className="h-12 rounded-md bg-surface-container" />
        </div>
      </Card>

      <Card className="animate-pulse space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-2">
            <div className="h-5 w-64 max-w-full rounded-md bg-surface-container" />
            <div className="h-4 w-80 max-w-full rounded-md bg-surface-container" />
          </div>
          <div className="h-8 w-36 rounded-md bg-surface-container" />
        </div>
        <div className="space-y-3">
          <div className="h-18 rounded-lg bg-surface-container" />
          <div className="h-18 rounded-lg bg-surface-container" />
          <div className="h-18 rounded-lg bg-surface-container" />
        </div>
      </Card>

      <MeetingVoteResultsSkeleton />
    </div>
  );
}

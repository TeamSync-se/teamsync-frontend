import { FolderOpen, SearchX } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const SKELETON_ROWS = [1, 2, 3, 4];
const LINK_CLASSES =
  "text-label-md text-primary-container hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container/30";

/** Khung chờ khi đang tải trang đầu của danh sách tài nguyên. */
export function ResourcesListSkeleton() {
  return (
    <Card className="p-4" aria-busy="true" aria-label="Đang tải danh sách tài nguyên">
      <div className="flex flex-col gap-4">
        {SKELETON_ROWS.map((row) => (
          <div key={row} className="flex items-center gap-3">
            <div className="size-10 shrink-0 animate-pulse rounded-lg bg-surface-container" />
            <div className="h-5 flex-1 animate-pulse rounded-md bg-surface-container" />
            <div className="hidden h-5 w-40 animate-pulse rounded-md bg-surface-container sm:block" />
          </div>
        ))}
      </div>
    </Card>
  );
}

/** Khung chờ khi đang tải chi tiết một tài nguyên. */
export function ResourceDetailSkeleton() {
  return (
    <Card className="flex flex-col gap-4" aria-busy="true" aria-label="Đang tải tài nguyên">
      <div className="flex items-center gap-4">
        <div className="size-14 shrink-0 animate-pulse rounded-lg bg-surface-container" />
        <div className="h-6 flex-1 animate-pulse rounded-md bg-surface-container" />
      </div>
      <div className="h-32 animate-pulse rounded-lg bg-surface-container-low" />
      <div className="h-10 w-48 animate-pulse rounded-md bg-surface-container" />
    </Card>
  );
}

/** Nhóm chưa có tài nguyên, hoặc không có tệp nào khớp từ khóa `query`. */
export function ResourcesEmpty({ query }: { query: string }) {
  const searching = query !== "";
  const Icon = searching ? SearchX : FolderOpen;
  return (
    <Card className="flex flex-col items-center gap-3 py-10 text-center">
      <Icon className="size-10 text-secondary-text" aria-hidden="true" />
      <p className="text-body-md text-secondary-text">
        {searching
          ? `Không tìm thấy tài nguyên nào khớp với "${query}"`
          : "Nhóm chưa có tài nguyên nào"}
      </p>
    </Card>
  );
}

type ResourcesErrorStateProps = {
  message: string;
  isRetrying: boolean;
  onRetry: () => void;
};

/** Lỗi mạng hoặc `5xx`: thông báo tiếng Việt kèm nút "Thử lại". */
export function ResourcesErrorState({ message, isRetrying, onRetry }: ResourcesErrorStateProps) {
  return (
    <Card className="flex flex-col items-center gap-3 text-center">
      <p role="alert" className="text-error">
        {message}
      </p>
      <Button variant="secondary" onClick={onRetry} disabled={isRetrying}>
        Thử lại
      </Button>
    </Card>
  );
}

type ResourcesRefetchErrorProps = ResourcesErrorStateProps & {
  /** Câu mở đầu, ví dụ "Chưa tải lại được danh sách tài nguyên." */
  title: string;
};

/**
 * Tải lại thất bại trong khi vẫn còn dữ liệu đã tải: giữ dữ liệu cũ trên màn hình,
 * báo nguyên nhân kèm nút "Thử lại".
 */
export function ResourcesRefetchError({
  title,
  message,
  isRetrying,
  onRetry,
}: ResourcesRefetchErrorProps) {
  return (
    <div
      role="alert"
      className="flex flex-wrap items-center justify-between gap-3 rounded-md bg-error-container px-4 py-3 text-body-md text-on-error-container"
    >
      <div className="flex flex-col gap-1">
        <p>{title} Trang đang hiện dữ liệu đã tải trước đó.</p>
        <p>{message}</p>
      </div>
      <Button variant="secondary" onClick={onRetry} disabled={isRetrying}>
        {isRetrying ? "Đang thử lại..." : "Thử lại"}
      </Button>
    </div>
  );
}

/** Tài nguyên không tồn tại hoặc thuộc nhóm khác: hiện `detail` và đường về danh sách. */
export function ResourceNotFound({ groupId, message }: { groupId: number; message: string }) {
  return (
    <Card className="flex flex-col items-center gap-3 text-center">
      <p role="alert" className="text-error">
        {message}
      </p>
      <Link href={`/groups/${groupId}/resources`} className={LINK_CLASSES}>
        Quay lại danh sách tài nguyên
      </Link>
    </Card>
  );
}

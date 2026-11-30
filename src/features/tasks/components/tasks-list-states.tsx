import { ClipboardList, SearchX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const SKELETON_ROWS = [1, 2, 3, 4, 5];

/** Khung xương đang tải cho màn hình danh sách nhiệm vụ. */
export function TasksListSkeleton() {
  return (
    <Card className="p-4" aria-busy="true" aria-label="Đang tải danh sách nhiệm vụ">
      <div className="flex flex-col gap-3">
        {SKELETON_ROWS.map((row) => (
          <div
            key={row}
            className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3 last:border-b-0 last:pb-0"
          >
            <div className="h-5 w-56 animate-pulse rounded-md bg-surface-container" />
            <div className="flex items-center gap-3">
              <div className="h-5 w-28 animate-pulse rounded-md bg-surface-container" />
              <div className="h-6 w-24 animate-pulse rounded-md bg-surface-container" />
              <div className="h-5 w-20 animate-pulse rounded-md bg-surface-container" />
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

type TasksListEmptyProps = {
  hasActiveFilters: boolean;
  onClearFilters: () => void;
};

/** Phân biệt nhóm chưa có nhiệm vụ với không có kết quả phù hợp bộ lọc. */
export function TasksListEmpty({
  hasActiveFilters,
  onClearFilters,
}: TasksListEmptyProps) {
  if (hasActiveFilters) {
    return (
      <Card className="flex flex-col items-center gap-3 py-10 text-center">
        <SearchX className="size-10 text-secondary-text" aria-hidden="true" />
        <div className="flex flex-col gap-1">
          <h2 className="text-headline-sm text-primary-text">
            Không có nhiệm vụ phù hợp
          </h2>
          <p className="text-body-md text-secondary-text">
            Không tìm thấy nhiệm vụ nào khớp từ khóa tìm kiếm hoặc bộ lọc hiện tại.
          </p>
        </div>
        <Button variant="secondary" onClick={onClearFilters}>
          Xóa điều kiện lọc
        </Button>
      </Card>
    );
  }

  return (
    <Card className="flex flex-col items-center gap-3 py-10 text-center">
      <ClipboardList className="size-10 text-secondary-text" aria-hidden="true" />
      <div className="flex flex-col gap-1">
        <h2 className="text-headline-sm text-primary-text">
          Nhóm chưa có nhiệm vụ nào
        </h2>
        <p className="text-body-md text-secondary-text">
          Các nhiệm vụ được giao trong nhóm sẽ hiển thị tại đây.
        </p>
      </div>
    </Card>
  );
}

type TasksOutOfRangeStateProps = {
  totalPages: number;
  onResetPage: () => void;
};

export function TasksOutOfRangeState({
  totalPages,
  onResetPage,
}: TasksOutOfRangeStateProps) {
  return (
    <Card className="flex flex-col items-center gap-3 py-8 text-center">
      <h2 className="text-headline-sm text-primary-text">
        Trang không có dữ liệu
      </h2>
      <p className="text-body-md text-secondary-text">
        Trang hiện tại vượt quá tổng số {totalPages} trang kết quả.
      </p>
      <Button variant="secondary" onClick={onResetPage}>
        Về trang đầu
      </Button>
    </Card>
  );
}

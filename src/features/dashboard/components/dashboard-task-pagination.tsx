import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

type DashboardTaskPaginationProps = {
  page: number;
  size: number;
  totalItems: number;
  totalPages: number;
  itemCount: number;
  isFetching: boolean;
  selectedGroupName: string | null;
  onPageChange: (nextPage: number) => void;
};

/** Thanh phân trang và tóm tắt phạm vi dữ liệu cho khối Nhiệm vụ được giao. */
export function DashboardTaskPagination({
  page,
  size,
  totalItems,
  totalPages,
  itemCount,
  isFetching,
  selectedGroupName,
  onPageChange,
}: DashboardTaskPaginationProps) {
  if (totalItems === 0 || totalPages === 0 || itemCount === 0) {
    return null;
  }

  const from = page * size + 1;
  const to = from + itemCount - 1;
  const hasPrev = page > 0;
  const hasNext = page + 1 < totalPages;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-surface px-4 py-3 text-label-sm text-secondary-text">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span>
          Hiển thị{" "}
          <span className="font-medium text-primary-text">
            {from}–{to}
          </span>{" "}
          trong tổng số{" "}
          <span className="font-medium text-primary-text">{totalItems}</span>{" "}
          nhiệm vụ{selectedGroupName ? " của nhóm" : ""}
        </span>
        <span className={selectedGroupName ? "font-medium text-primary-container" : ""}>
          {selectedGroupName ? `Bộ lọc: ${selectedGroupName}` : "Phạm vi: Tất cả nhóm"}
        </span>
      </div>

      {totalPages > 1 ? (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-label-md text-secondary-text">
            Trang {page + 1} / {totalPages}
          </span>
          <Button
            variant="secondary"
            disabled={!hasPrev || isFetching}
            onClick={() => onPageChange(page - 1)}
          >
            <ChevronLeft className="size-4" aria-hidden="true" />
            Trang trước
          </Button>
          <Button
            variant="secondary"
            disabled={!hasNext || isFetching}
            onClick={() => onPageChange(page + 1)}
          >
            Trang sau
            <ChevronRight className="size-4" aria-hidden="true" />
          </Button>
        </div>
      ) : null}
    </div>
  );
}

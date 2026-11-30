import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

type TaskPaginationProps = {
  page: number;
  size: number;
  totalItems: number;
  totalPages: number;
  itemCount: number;
  isFetching: boolean;
  onPageChange: (nextPage: number) => void;
};

/** Điều khiển phân trang dựa trên `page`, `size`, `totalItems`, `totalPages` từ API. */
export function TaskPagination({
  page,
  size,
  totalItems,
  totalPages,
  itemCount,
  isFetching,
  onPageChange,
}: TaskPaginationProps) {
  if (totalItems === 0 || totalPages === 0 || itemCount === 0) {
    return null;
  }

  const from = page * size + 1;
  const to = from + itemCount - 1;
  const hasPrev = page > 0;
  const hasNext = page + 1 < totalPages;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-surface px-4 py-3">
      <p className="text-body-md text-secondary-text">
        Hiển thị{" "}
        <span className="font-medium text-primary-text">
          {from}–{to}
        </span>{" "}
        trong tổng số{" "}
        <span className="font-medium text-primary-text">{totalItems}</span> nhiệm
        vụ
      </p>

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
    </div>
  );
}

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

type ResourcePaginationProps = {
  page: number;
  totalPages: number;
  isFetching: boolean;
  onPageChange: (nextPage: number) => void;
};

/** Trang trước, trang sau và vị trí trang hiện tại; chỉ hiện khi có từ 2 trang. */
export function ResourcePagination({
  page,
  totalPages,
  isFetching,
  onPageChange,
}: ResourcePaginationProps) {
  if (totalPages <= 1) return null;
  return (
    <nav
      aria-label="Phân trang tài nguyên"
      className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-surface px-4 py-3"
    >
      <span className="text-label-md text-secondary-text">
        Trang {page + 1} / {totalPages}
      </span>
      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant="secondary"
          disabled={page === 0 || isFetching}
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
          Trang trước
        </Button>
        <Button
          variant="secondary"
          disabled={page + 1 >= totalPages || isFetching}
          onClick={() => onPageChange(page + 1)}
        >
          Trang sau
          <ChevronRight className="size-4" aria-hidden="true" />
        </Button>
      </div>
    </nav>
  );
}

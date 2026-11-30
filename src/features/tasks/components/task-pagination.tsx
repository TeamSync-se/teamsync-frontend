"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";

type TaskPaginationProps = {
  page: number;
  size: number;
  totalItems: number;
  totalPages: number;
  itemCount: number;
  isFetching: boolean;
  focusDirection?: "prev" | "next" | null;
  onFocusRestored?: () => void;
  onPageChange: (nextPage: number, direction?: "prev" | "next") => void;
};

/** Điều khiển phân trang dựa trên `page`, `size`, `totalItems`, `totalPages` từ API. */
export function TaskPagination({
  page,
  size,
  totalItems,
  totalPages,
  itemCount,
  isFetching,
  focusDirection = null,
  onFocusRestored,
  onPageChange,
}: TaskPaginationProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!focusDirection || isFetching) {
      return;
    }
    const target =
      containerRef.current?.querySelector<HTMLButtonElement>(
        `button[data-pagination="${focusDirection}"]:not(:disabled)`,
      ) ??
      containerRef.current?.querySelector<HTMLButtonElement>(
        "button[data-pagination]:not(:disabled)",
      );
    target?.focus();
    onFocusRestored?.();
  }, [focusDirection, isFetching, onFocusRestored, page]);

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

      <div ref={containerRef} className="flex flex-wrap items-center gap-2">
        <span className="text-label-md text-secondary-text">
          Trang {page + 1} / {totalPages}
        </span>
        <Button
          data-pagination="prev"
          variant="secondary"
          disabled={!hasPrev || isFetching}
          onClick={() => onPageChange(page - 1, "prev")}
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
          Trang trước
        </Button>
        <Button
          data-pagination="next"
          variant="secondary"
          disabled={!hasNext || isFetching}
          onClick={() => onPageChange(page + 1, "next")}
        >
          Trang sau
          <ChevronRight className="size-4" aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}

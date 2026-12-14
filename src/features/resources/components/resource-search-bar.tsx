"use client";

import { FolderOpen, Search, X } from "lucide-react";

type ResourceSearchBarProps = {
  value: string;
  onChange: (value: string) => void;
  /** Tổng số tài nguyên khớp điều kiện; `null` khi chưa có dữ liệu. */
  totalItems: number | null;
};

/** Ô tìm kiếm theo tên tệp kèm tổng số tài nguyên (prototype 4.1). */
export function ResourceSearchBar({ value, onChange, totalItems }: ResourceSearchBarProps) {
  return (
    <div className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="relative w-full sm:max-w-md">
        <label htmlFor="resource-search-input" className="sr-only">
          Tìm kiếm tài nguyên theo tên tệp
        </label>
        <Search
          className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-secondary-text"
          aria-hidden="true"
        />
        <input
          id="resource-search-input"
          type="text"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder="Tìm kiếm tài nguyên theo tên tệp..."
          className="h-10 w-full rounded-md border border-border bg-surface pl-9 pr-9 text-body-md text-primary-text placeholder:text-secondary-text focus:border-primary-container focus:outline-none focus:ring-2 focus:ring-primary-container/30"
        />
        {value !== "" && (
          <button
            type="button"
            onClick={() => onChange("")}
            aria-label="Xóa từ khóa tìm kiếm"
            className="absolute right-2 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded-md text-secondary-text hover:bg-background hover:text-primary-text"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        )}
      </div>
      <div className="inline-flex items-center gap-2 text-label-md text-secondary-text">
        <FolderOpen className="size-4" aria-hidden="true" />
        {totalItems === null ? (
          <span
            aria-hidden="true"
            className="inline-block h-4 w-20 animate-pulse rounded-md bg-surface-container"
          />
        ) : (
          <span>
            <span className="font-semibold text-primary-text">{totalItems}</span> tài nguyên
          </span>
        )}
      </div>
    </div>
  );
}

"use client";

import {
  ChevronDown,
  Filter,
  FolderKanban,
  RefreshCw,
  Search,
  X,
} from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { DashboardGroupOption } from "@/features/dashboard/types";

type DashboardToolbarProps = {
  groups: DashboardGroupOption[];
  selectedGroup: DashboardGroupOption | null;
  keyword: string;
  isFetching: boolean;
  onGroupChange: (groupId: number | null) => void;
  onKeywordChange: (keyword: string) => void;
  onRefresh: () => void;
};

/** Thanh tiêu đề, chọn nhóm lọc, tìm nhanh và ngữ cảnh bộ lọc đang áp dụng. */
export function DashboardToolbar({
  groups,
  selectedGroup,
  keyword,
  isFetching,
  onGroupChange,
  onKeywordChange,
  onRefresh,
}: DashboardToolbarProps) {
  const handleSelectChange = (value: string) => {
    if (value === "") {
      onGroupChange(null);
      return;
    }
    const parsed = Number(value);
    if (Number.isSafeInteger(parsed) && parsed > 0) {
      onGroupChange(parsed);
    }
  };

  return (
    <div className="flex flex-col gap-gutter">
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div>
          <h1 className="text-headline-lg text-primary-text">Dashboard</h1>
          <p className="mt-1 text-body-md text-secondary-text">
            Tổng hợp nhiệm vụ được phân công và các buổi họp sắp tới từ các nhóm bạn tham gia.
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
          <div className="relative w-full sm:w-56">
            <select
              aria-label="Lọc theo nhóm"
              value={selectedGroup ? String(selectedGroup.id) : ""}
              onChange={(event) => handleSelectChange(event.target.value)}
              className="h-10 w-full appearance-none rounded-md border border-border bg-surface pl-3 pr-9 text-label-md text-primary-text focus:border-primary-container focus:outline-none focus:ring-2 focus:ring-primary-container/30"
            >
              <option value="">Tất cả nhóm</option>
              {groups.map((group) => (
                <option key={group.id} value={String(group.id)}>
                  {group.name}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-2.5 top-1/2 size-4 -translate-y-1/2 text-secondary-text"
              aria-hidden="true"
            />
          </div>

          <div className="flex items-center gap-2">
            <div className="relative min-w-0 flex-1 sm:w-56 sm:flex-none">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 z-10 size-4 -translate-y-1/2 text-secondary-text"
                aria-hidden="true"
              />
              <Input
                type="search"
                aria-label="Tìm nhanh nhiệm vụ hoặc cuộc họp"
                placeholder="Tìm nhanh..."
                value={keyword}
                onChange={(event) => onKeywordChange(event.target.value)}
                className="pl-9"
              />
            </div>

            <Button
              variant="secondary"
              onClick={onRefresh}
              disabled={isFetching}
              aria-label="Làm mới dữ liệu"
              title="Làm mới dữ liệu"
              className="w-10 shrink-0 px-0"
            >
              <RefreshCw
                className={`size-4 ${isFetching ? "animate-spin" : ""}`}
                aria-hidden="true"
              />
            </Button>
          </div>
        </div>
      </div>

      {selectedGroup ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-surface px-4 py-3">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <FolderKanban
              className="size-4 shrink-0 text-primary-container"
              aria-hidden="true"
            />
            <span className="text-label-md text-secondary-text">
              Lọc theo nhóm:
            </span>
            <Badge tone="info">
              <span className="max-w-52 truncate sm:max-w-xs">
                {selectedGroup.name}
              </span>
            </Badge>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-label-sm text-secondary-text transition-colors hover:bg-background hover:text-error focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container/30"
            >
              <X className="size-3.5" aria-hidden="true" />
              Xóa bộ lọc
            </Link>
          </div>
          <Badge tone="neutral">
            <span className="inline-flex items-center gap-1 whitespace-nowrap">
              <Filter className="size-3.5" aria-hidden="true" />
              Đang áp dụng: 1 bộ lọc
            </span>
          </Badge>
        </div>
      ) : null}
    </div>
  );
}

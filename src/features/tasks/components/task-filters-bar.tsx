"use client";

import { RotateCcw, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TASK_STATUS_OPTIONS } from "@/features/tasks/constants";
import type { TaskMemberOption, TaskStatus } from "@/features/tasks/types";

type TaskFiltersBarProps = {
  searchValue: string;
  onSearchChange: (value: string) => void;
  statusFilter?: TaskStatus;
  onStatusChange: (status: TaskStatus | undefined) => void;
  assigneeFilter?: number;
  onAssigneeChange: (assigneeId: number | undefined) => void;
  members: TaskMemberOption[];
  isLoadingMembers: boolean;
  membersError: string | null;
  onRetryMembers: () => void;
};

const SELECT_CLASSES =
  "h-10 w-full rounded-md border border-border bg-surface px-3 text-body-md text-primary-text focus:border-primary-container focus:outline-none focus:ring-2 focus:ring-primary-container/30 disabled:cursor-not-allowed disabled:bg-background disabled:text-secondary-text";

/** Thanh tìm kiếm và lọc kết hợp theo tên, trạng thái và người phụ trách. */
export function TaskFiltersBar({
  searchValue,
  onSearchChange,
  statusFilter,
  onStatusChange,
  assigneeFilter,
  onAssigneeChange,
  members,
  isLoadingMembers,
  membersError,
  onRetryMembers,
}: TaskFiltersBarProps) {
  return (
    <div className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4">
      <div className="grid gap-3 md:grid-cols-12">
        <div className="relative md:col-span-6">
          <label htmlFor="task-search-input" className="sr-only">
            Tìm kiếm theo tên nhiệm vụ
          </label>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-secondary-text"
            aria-hidden="true"
          />
          <input
            id="task-search-input"
            type="text"
            value={searchValue}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Tìm kiếm theo tên nhiệm vụ..."
            className="h-10 w-full rounded-md border border-border bg-surface pl-9 pr-9 text-body-md text-primary-text placeholder:text-secondary-text focus:border-primary-container focus:outline-none focus:ring-2 focus:ring-primary-container/30"
          />
          {searchValue !== "" && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              aria-label="Xóa từ khóa tìm kiếm"
              className="absolute right-2 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded-md text-secondary-text hover:bg-background hover:text-primary-text"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="md:col-span-3">
          <label htmlFor="task-status-filter" className="sr-only">
            Lọc theo trạng thái
          </label>
          <select
            id="task-status-filter"
            aria-label="Lọc theo trạng thái"
            value={statusFilter ?? ""}
            onChange={(e) => onStatusChange(e.target.value ? (e.target.value as TaskStatus) : undefined)}
            className={SELECT_CLASSES}
          >
            <option value="">Tất cả trạng thái</option>
            {TASK_STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-3">
          <label htmlFor="task-assignee-filter" className="sr-only">
            Lọc theo người phụ trách
          </label>
          <select
            id="task-assignee-filter"
            aria-label="Lọc theo người phụ trách"
            value={assigneeFilter !== undefined ? String(assigneeFilter) : ""}
            disabled={isLoadingMembers || membersError !== null}
            onChange={(e) => onAssigneeChange(e.target.value ? Number(e.target.value) : undefined)}
            className={SELECT_CLASSES}
          >
            {isLoadingMembers ? (
              <option value="">Đang tải thành viên...</option>
            ) : membersError !== null ? (
              <option value="">Không thể tải thành viên</option>
            ) : (
              <>
                <option value="">Tất cả người phụ trách</option>
                {members.map((member) => (
                  <option key={member.id} value={String(member.id)}>
                    {member.fullName}
                  </option>
                ))}
              </>
            )}
          </select>
        </div>
      </div>

      {membersError !== null && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-error-container bg-error-container/30 px-3 py-2 text-label-sm text-on-error-container"
        >
          <span>{membersError}</span>
          <div className="flex flex-wrap items-center gap-2">
            {assigneeFilter !== undefined && (
              <Button variant="secondary" className="h-8 px-3 text-label-sm" onClick={() => onAssigneeChange(undefined)}>
                Bỏ lọc người phụ trách
              </Button>
            )}
            <Button variant="secondary" className="h-8 px-3 text-label-sm" onClick={onRetryMembers}>
              <RotateCcw className="size-3.5" aria-hidden="true" />
              Thử lại
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

"use client";

import { CreateTaskAction } from "@/features/tasks/components/create-task-action";
import { TaskCardList } from "@/features/tasks/components/task-card-list";
import { TaskFiltersBar } from "@/features/tasks/components/task-filters-bar";
import { TaskPagination } from "@/features/tasks/components/task-pagination";
import { TaskTable } from "@/features/tasks/components/task-table";
import { TasksErrorState } from "@/features/tasks/components/tasks-error-state";
import {
  TasksListEmpty,
  TasksListSkeleton,
  TasksOutOfRangeState,
} from "@/features/tasks/components/tasks-list-states";
import { DEFAULT_TASK_PAGE_SIZE } from "@/features/tasks/constants";
import { findNotFoundApiError } from "@/features/tasks/create-task-errors";
import { parsePositiveIntId } from "@/features/tasks/format";
import {
  useGroupTasks,
  useGroupUnfilteredTasks,
  useTaskAssigneeOptions,
  useTaskGroupContext,
  useTaskListFilters,
} from "@/features/tasks/hooks";
import { ApiError } from "@/lib/api-client";

type TasksListViewProps = {
  rawGroupId: string;
};

/** Màn hình danh sách nhiệm vụ của nhóm (6.1 — `/groups/[groupId]/tasks`). */
export function TasksListView({ rawGroupId }: TasksListViewProps) {
  const groupId = parsePositiveIntId(rawGroupId);
  if (groupId === null) {
    return (
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-5">
        <TasksErrorState kind="invalid-group" />
      </div>
    );
  }
  return <TasksListContent key={groupId} groupId={groupId} />;
}

function TasksListContent({ groupId }: { groupId: number }) {
  const filters = useTaskListFilters();
  const tasksQuery = useGroupTasks(groupId, {
    q: filters.appliedQ,
    status: filters.status,
    assigneeId: filters.assigneeId,
    page: filters.page,
    size: DEFAULT_TASK_PAGE_SIZE,
  });
  const membersQuery = useTaskAssigneeOptions(groupId);
  const groupQuery = useTaskGroupContext(groupId);
  const pageData = tasksQuery.data;
  const groupNotFoundError = findNotFoundApiError(
    membersQuery.isError && membersQuery.error,
    groupQuery.isError && groupQuery.error,
  );
  const fatalListError = groupNotFoundError ?? (tasksQuery.isError ? tasksQuery.error : null);
  const shouldVerifyEmptyGroup = filters.hasActiveFilters && pageData?.totalItems === 0;
  const unfilteredQuery = useGroupUnfilteredTasks(groupId, shouldVerifyEmptyGroup);
  const membersError = membersQuery.isError && !groupNotFoundError
    ? membersQuery.error instanceof ApiError
      ? membersQuery.error.message
      : "Không tải được danh sách thành viên. Vui lòng thử lại."
    : null;
  const hideFiltersForFatalError =
    Boolean(groupNotFoundError) || (tasksQuery.isError && !filters.hasActiveFilters);
  const isWaitingUnfilteredCheck =
    shouldVerifyEmptyGroup && !unfilteredQuery.data?.totalItems && unfilteredQuery.isFetching;
  const isGroupEmpty =
    !filters.hasActiveFilters || (unfilteredQuery.isSuccess && unfilteredQuery.data.totalItems === 0);
  const retryMembersAndRole = () => {
    void membersQuery.refetch();
    void groupQuery.refetch();
  };

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h1 className="text-headline-lg text-primary-text">Nhiệm vụ</h1>
          <p className="text-body-md text-secondary-text">
            Quản lý và theo dõi danh sách công việc trong nhóm.
          </p>
        </div>
        {!groupNotFoundError && (
          <div className="flex flex-wrap items-center gap-3">
            {!hideFiltersForFatalError && !tasksQuery.isError && (
              <div className="inline-flex h-10 items-center gap-2 rounded-md border border-border bg-surface px-3 text-label-md text-secondary-text">
                <span>Tổng số:</span>
                {tasksQuery.isPending || pageData === undefined ? (
                  <span
                    aria-hidden="true"
                    className="inline-block h-4 w-16 animate-pulse rounded-md bg-surface-container"
                  />
                ) : (
                  <span className="font-semibold text-primary-text">
                    {pageData.totalItems} nhiệm vụ
                  </span>
                )}
              </div>
            )}
            <CreateTaskAction key={groupId} groupId={groupId} hideTrigger={hideFiltersForFatalError} />
          </div>
        )}
      </div>
      {!hideFiltersForFatalError && (
        <TaskFiltersBar
          searchValue={filters.searchInput}
          onSearchChange={filters.handleSearchChange}
          statusFilter={filters.status}
          onStatusChange={filters.handleStatusChange}
          assigneeFilter={filters.assigneeId}
          onAssigneeChange={filters.handleAssigneeChange}
          members={membersQuery.data ?? []}
          isLoadingMembers={membersQuery.isPending}
          membersError={membersError}
          onRetryMembers={retryMembersAndRole}
        />
      )}
      {(tasksQuery.isPending && !groupNotFoundError) || isWaitingUnfilteredCheck ? (
        <TasksListSkeleton />
      ) : fatalListError || !pageData ? (
        <TasksErrorState
          kind="api"
          groupId={groupId}
          error={fatalListError}
          isRetrying={tasksQuery.isFetching || membersQuery.isFetching || groupQuery.isFetching}
          onRetry={() => {
            void tasksQuery.refetch();
            retryMembersAndRole();
          }}
        />
      ) : pageData.totalPages > 0 && filters.page >= pageData.totalPages ? (
        <TasksOutOfRangeState
          totalPages={pageData.totalPages}
          onResetPage={() => filters.handlePageChange(0)}
        />
      ) : pageData.items.length === 0 ? (
        <TasksListEmpty
          isFilteredEmpty={!isGroupEmpty}
          onClearFilters={filters.clearAllFilters}
        />
      ) : (
        <div className="flex flex-col gap-4">
          <TaskTable groupId={groupId} tasks={pageData.items} />
          <TaskCardList groupId={groupId} tasks={pageData.items} />
          <TaskPagination
            page={pageData.page}
            size={pageData.size}
            totalItems={pageData.totalItems}
            totalPages={pageData.totalPages}
            itemCount={pageData.items.length}
            isFetching={tasksQuery.isFetching}
            focusDirection={filters.focusDirection}
            onFocusRestored={filters.clearFocusDirection}
            onPageChange={filters.handlePageChange}
          />
        </div>
      )}
    </div>
  );
}

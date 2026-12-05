"use client";

import { Button } from "@/components/ui/button";
import { ApiError } from "@/lib/api-client";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import {
  TaskDetailDiscussionPlaceholder,
  TaskDetailSkeleton,
} from "@/features/tasks/components/task-detail-discussion-placeholder";
import { TaskDetailInfoCard } from "@/features/tasks/components/task-detail-info-card";
import { TasksErrorState } from "@/features/tasks/components/tasks-error-state";
import { parsePositiveIntId } from "@/features/tasks/format";
import { useTaskDetail } from "@/features/tasks/hooks";

type TaskDetailViewProps = {
  rawGroupId: string;
  rawTaskId: string;
};

/** Màn hình chi tiết nhiệm vụ (6.2 — `/groups/[groupId]/tasks/[taskId]`). */
export function TaskDetailView({ rawGroupId, rawTaskId }: TaskDetailViewProps) {
  const groupId = parsePositiveIntId(rawGroupId);
  const taskId = parsePositiveIntId(rawTaskId);

  if (groupId === null) {
    return (
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-5">
        <TasksErrorState kind="invalid-group" />
      </div>
    );
  }

  if (taskId === null) {
    return (
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-5">
        <TasksErrorState
          kind="invalid-task"
          groupId={groupId}
          backToTasksHref={`/groups/${groupId}/tasks`}
        />
      </div>
    );
  }

  return (
    <TaskDetailContent
      key={`${groupId}-${taskId}`}
      groupId={groupId}
      taskId={taskId}
    />
  );
}

function TaskDetailContent({
  groupId,
  taskId,
}: {
  groupId: number;
  taskId: number;
}) {
  const tasksPath = `/groups/${groupId}/tasks`;
  const detailQuery = useTaskDetail(groupId, taskId);
  const detail = detailQuery.data;
  const error = detailQuery.error;
  const recoverable = !(error instanceof ApiError) || error.status === 0 || error.status >= 500;
  const showRefreshError = detailQuery.isRefetchError && recoverable;

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-surface px-4 py-3">
        <Link
          href={tasksPath}
          className="inline-flex items-center gap-2 text-label-md text-primary-container hover:underline"
        >
          <ArrowLeft className="size-4 shrink-0" aria-hidden="true" />
          Quay lại danh sách nhiệm vụ
        </Link>
      </div>

      {showRefreshError && (
        <div role="alert" className="flex flex-wrap items-center gap-3 text-body-md">
          <span>Chưa tải lại được chi tiết. Trang đang hiển thị dữ liệu đã tải trước đó.</span>
          <Button variant="secondary" disabled={detailQuery.isFetching} onClick={() => void detailQuery.refetch()}>
            Thử lại
          </Button>
        </div>
      )}
      {detailQuery.isPending ? (
        <TaskDetailSkeleton />
      ) : !detail || (detailQuery.isError && !showRefreshError) ? (
        <TasksErrorState
          kind="api"
          groupId={groupId}
          backToTasksHref={tasksPath}
          error={detailQuery.error}
          isRetrying={detailQuery.isFetching}
          onRetry={() => {
            void detailQuery.refetch();
          }}
        />
      ) : (
        <div className="grid items-start gap-gutter lg:grid-cols-12">
          <TaskDetailInfoCard task={detail} />
          <TaskDetailDiscussionPlaceholder />
        </div>
      )}
    </div>
  );
}

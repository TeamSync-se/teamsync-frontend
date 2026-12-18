"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { TaskDetailInfoCard } from "@/features/tasks/components/task-detail-info-card";
import { TasksErrorState } from "@/features/tasks/components/tasks-error-state";
import { isNotFoundApiError } from "@/features/tasks/create-task-errors";
import { parsePositiveIntId } from "@/features/tasks/format";
import { useTaskDetail, useTaskGroupContext } from "@/features/tasks/hooks";
import { ApiError } from "@/lib/api-client";

type TaskDetailViewProps = {
  rawGroupId: string;
  rawTaskId: string;
  /** Khung thảo luận cột phải (ghép ở tầng route). */
  discussion?: ReactNode;
};

/** Màn hình chi tiết nhiệm vụ (6.2 — `/groups/[groupId]/tasks/[taskId]`). */
export function TaskDetailView({
  rawGroupId,
  rawTaskId,
  discussion,
}: TaskDetailViewProps) {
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
      discussion={discussion}
    />
  );
}

function TaskDetailContent({
  groupId,
  taskId,
  discussion,
}: {
  groupId: number;
  taskId: number;
  discussion?: ReactNode;
}) {
  const tasksPath = `/groups/${groupId}/tasks`;
  const detailQuery = useTaskDetail(groupId, taskId);
  const groupQuery = useTaskGroupContext(groupId);
  const detail = detailQuery.data;
  const detailError = detailQuery.error;
  const groupNotFoundError =
    groupQuery.isError && isNotFoundApiError(groupQuery.error)
      ? groupQuery.error
      : null;
  const isRecoverableRefetchError =
    !groupNotFoundError &&
    detailQuery.isRefetchError &&
    (!(detailError instanceof ApiError) ||
      detailError.status === 0 ||
      detailError.status >= 500);
  const fatalError =
    groupNotFoundError ?? (detailQuery.isError ? detailError : null);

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

      {isRecoverableRefetchError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-md bg-error-container px-4 py-3 text-body-md text-on-error-container"
        >
          <span>
            Chưa tải lại được chi tiết nhiệm vụ. Trang đang giữ dữ liệu đã tải
            trước đó.
          </span>
          <Button
            variant="secondary"
            disabled={detailQuery.isFetching}
            onClick={() => void detailQuery.refetch()}
          >
            {detailQuery.isFetching ? "Đang thử lại..." : "Thử lại"}
          </Button>
        </div>
      )}

      {detailQuery.isPending && !groupNotFoundError ? (
        <TaskDetailSkeleton />
      ) : groupNotFoundError ||
        !detail ||
        (detailQuery.isError && !isRecoverableRefetchError) ? (
        <TasksErrorState
          kind="api"
          groupId={groupId}
          backToTasksHref={tasksPath}
          error={fatalError}
          isRetrying={detailQuery.isFetching || groupQuery.isFetching}
          onRetry={() => {
            void detailQuery.refetch();
            void groupQuery.refetch();
          }}
        />
      ) : (
        <div className="grid items-start gap-gutter lg:grid-cols-12">
          <TaskDetailInfoCard
            key={`${detail.groupId}-${detail.id}`}
            task={detail}
          />
          {discussion && <div className="lg:col-span-5">{discussion}</div>}
        </div>
      )}
    </div>
  );
}

/** Khung xương đang tải cho màn hình chi tiết nhiệm vụ (6.2). */
function TaskDetailSkeleton() {
  return (
    <div
      className="grid gap-gutter lg:grid-cols-12"
      aria-busy="true"
      aria-label="Đang tải chi tiết nhiệm vụ"
    >
      <Card className="flex flex-col gap-4 p-5 lg:col-span-7">
        <div className="h-7 w-3/4 animate-pulse rounded-md bg-surface-container" />
        <div className="h-24 w-full animate-pulse rounded-md bg-surface-container" />
        <div className="grid gap-4 rounded-lg bg-surface-container-low p-4 sm:grid-cols-2">
          <div className="h-12 animate-pulse rounded-md bg-surface-container" />
          <div className="h-12 animate-pulse rounded-md bg-surface-container" />
          <div className="h-12 animate-pulse rounded-md bg-surface-container" />
          <div className="h-12 animate-pulse rounded-md bg-surface-container" />
        </div>
      </Card>
      <Card className="flex flex-col gap-3 p-5 lg:col-span-5">
        <div className="h-6 w-48 animate-pulse rounded-md bg-surface-container" />
        <div className="h-36 w-full animate-pulse rounded-md bg-surface-container" />
      </Card>
    </div>
  );
}

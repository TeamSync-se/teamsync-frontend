"use client";

import { Calendar, Check, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { TaskAssigneeEditor } from "@/features/tasks/components/task-assignee-editor";
import { TaskStatusEditor } from "@/features/tasks/components/task-status-editor";
import {
  formatDateTimeVi,
  formatDueDate,
  getAvatarInitials,
} from "@/features/tasks/format";
import type { TaskDetail } from "@/features/tasks/types";
import { useReassignTaskEditor } from "@/features/tasks/use-reassign-task-editor";
import { useTaskDetailActions } from "@/features/tasks/use-task-detail-actions";
import { useTaskStatusEditor } from "@/features/tasks/use-task-status-editor";

type TaskDetailInfoCardProps = {
  task: TaskDetail;
};

/** Thẻ thông tin chi tiết nhiệm vụ bên cột trái của màn hình 6.2. */
export function TaskDetailInfoCard({ task }: TaskDetailInfoCardProps) {
  const assigneeEditor = useReassignTaskEditor(task);
  const statusEditor = useTaskStatusEditor(task);
  const actions = useTaskDetailActions(assigneeEditor, statusEditor);

  return (
    <Card className="flex flex-col gap-5 p-5 lg:col-span-7">
      <div className="flex flex-col gap-1.5">
        <span className="text-label-sm text-secondary-text">Tên nhiệm vụ</span>
        <h1 className="break-words text-headline-md text-primary-text">{task.title}</h1>
      </div>

      <div className="flex flex-col gap-1.5">
        <span className="text-label-sm text-secondary-text">Mô tả nhiệm vụ</span>
        <div className="rounded-md border border-border bg-surface-container-low p-4">
          {task.description !== null && task.description !== "" ? (
            <p className="whitespace-pre-line break-words text-body-md text-primary-text">
              {task.description}
            </p>
          ) : (
            <p className="italic text-body-md text-secondary-text">
              Chưa có mô tả chi tiết cho nhiệm vụ này.
            </p>
          )}
        </div>
      </div>

      <div className="grid gap-4 rounded-lg border border-border bg-surface-container-low p-4 sm:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-1.5">
          <span className="text-label-sm text-secondary-text">Người phụ trách</span>
          <div className="flex min-w-0 items-center gap-2">
            <span aria-hidden="true" className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary-subtle text-label-sm text-primary">
              {getAvatarInitials(task.assignee.fullName)}
            </span>
            <span className="break-words font-medium text-primary-text">
              {task.assignee.fullName}
            </span>
          </div>
          <TaskAssigneeEditor task={task} editor={assigneeEditor} isBusy={actions.isSaving} />
        </div>

        <div className="flex min-w-0 flex-col gap-1.5">
          <span className="text-label-sm text-secondary-text">Người tạo</span>
          <div className="flex min-w-0 items-center gap-2">
            <span aria-hidden="true" className="flex size-7 shrink-0 items-center justify-center rounded-full bg-secondary-container text-label-sm text-on-secondary-fixed">
              {getAvatarInitials(task.creator.fullName)}
            </span>
            <span className="break-words font-medium text-primary-text">
              {task.creator.fullName}
            </span>
          </div>
        </div>

        <div className="flex min-w-0 flex-col gap-1.5">
          <span className="text-label-sm text-secondary-text">Hạn chót</span>
          <div className="inline-flex items-center gap-2 text-body-md font-medium text-primary-text">
            <Calendar className="size-4 shrink-0 text-secondary-text" aria-hidden="true" />
            <span>{formatDueDate(task.dueDate)}</span>
          </div>
        </div>

        <div className="flex min-w-0 flex-col gap-1.5">
          {statusEditor.canRenderEditor ? (
            <label htmlFor="task-status-select" className="text-label-sm text-secondary-text">
              Trạng thái hiện tại
            </label>
          ) : (
            <span className="text-label-sm text-secondary-text">Trạng thái hiện tại</span>
          )}
          <TaskStatusEditor task={task} editor={statusEditor} isBusy={actions.isSaving} />
        </div>
      </div>

      {actions.combinedNotice && (
        <p role="status" className="rounded-md border border-primary-fixed-dim bg-primary-subtle px-3 py-2 text-body-md text-primary-container">
          {actions.combinedNotice}
        </p>
      )}

      {actions.hasAnyEditableSection && (
        <div className="flex flex-wrap items-center justify-end gap-2">
          <Button variant="secondary" disabled={!actions.canReset} onClick={actions.handleResetAll}>
            Đặt lại
          </Button>
          <Button disabled={!actions.canSave} onClick={() => void actions.handleSaveAll()}>
            <Check className="size-4 shrink-0" aria-hidden="true" />
            {actions.isSaving ? "Đang lưu..." : "Lưu thay đổi"}
          </Button>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-border pt-3 text-label-sm text-secondary-text">
        <span className="inline-flex items-center gap-1.5">
          <Clock className="size-3.5 shrink-0" aria-hidden="true" />
          Tạo lúc: {formatDateTimeVi(task.createdAt)}
        </span>
        <span>Cập nhật: {formatDateTimeVi(task.updatedAt)}</span>
      </div>
    </Card>
  );
}

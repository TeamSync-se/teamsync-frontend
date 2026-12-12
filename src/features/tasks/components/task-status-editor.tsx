"use client";

import { Button } from "@/components/ui/button";
import { TaskAssigneeFeedback } from "@/features/tasks/components/task-assignee-feedback";
import { TaskStatusBadge } from "@/features/tasks/components/task-status-badge";
import { TASK_STATUS_OPTIONS } from "@/features/tasks/constants";
import type { TaskDetail } from "@/features/tasks/types";
import type { TaskStatusEditorState } from "@/features/tasks/use-task-status-editor";

type TaskStatusEditorProps = {
  task: TaskDetail;
  editor: TaskStatusEditorState;
  isBusy: boolean;
};

/**
 * Khu vực hiển thị hoặc cập nhật trạng thái nhiệm vụ trên màn hình chi tiết 6.2 (FE #19).
 * Chỉ mở ô chọn khi người dùng là `LEADER` hoặc người phụ trách hiện tại còn thuộc nhóm.
 */
export function TaskStatusEditor({
  task,
  editor,
  isBusy,
}: TaskStatusEditorProps) {
  const syncAccess = () => void editor.handleSyncAccess();
  const refreshDetail = () => void editor.handleRefreshDetail();

  if (!editor.canRenderEditor) {
    return (
      <div className="flex min-w-0 flex-col gap-2">
        <div>
          <TaskStatusBadge status={task.status} />
        </div>
        {editor.isResolvingPermission && (
          <p role="status" className="text-label-sm text-secondary-text">
            Đang xác định quyền cập nhật...
          </p>
        )}
        {editor.permissionLoadError && (
          <div role="alert" className="flex flex-col gap-1.5">
            <p className="text-label-sm text-error">
              {editor.permissionLoadError}
            </p>
            <Button
              variant="secondary"
              disabled={editor.isRetryingPermission}
              className="w-fit"
              onClick={() => void editor.handleRetryPermission()}
            >
              {editor.isRetryingPermission ? "Đang thử lại..." : "Thử lại"}
            </Button>
          </div>
        )}
        {(editor.isGroupNotFound || editor.showForbiddenPrompt) && (
          <TaskAssigneeFeedback
            groupId={task.groupId}
            deniedKind={editor.isGroupNotFound ? "not-found" : "forbidden"}
            showForbiddenPrompt={editor.showForbiddenPrompt}
            isSyncingRole={editor.isSyncingAccess}
            isNetworkError={false}
            isRefreshingDetail={false}
            generalError={
              editor.isGroupNotFound
                ? editor.groupNotFoundMessage
                : (editor.errorState?.generalError ?? null)
            }
            savedNotice={null}
            forbiddenFallback="Bạn không có quyền cập nhật trạng thái nhiệm vụ này."
            syncLabel="Đồng bộ lại quyền và nhiệm vụ"
            onSyncRole={syncAccess}
            onRefreshDetail={refreshDetail}
          />
        )}
        {editor.revokedNotice && (
          <p role="alert" className="text-label-sm text-error">
            {editor.revokedNotice}
          </p>
        )}
      </div>
    );
  }

  const fieldError = editor.errorState?.fieldError ?? null;

  return (
    <div className="flex min-w-0 flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2">
        <TaskStatusBadge status={task.status} />
      </div>
      <select
        id="task-status-select"
        aria-label="Trạng thái hiện tại"
        value={editor.selected}
        disabled={isBusy || editor.pending || editor.blocked}
        aria-invalid={fieldError ? true : undefined}
        aria-describedby={fieldError ? "task-status-error" : undefined}
        onChange={(event) => editor.handleSelectChange(event.target.value)}
        className={`h-10 w-full min-w-0 rounded-md border bg-surface px-3 text-body-md text-primary-text focus:outline-none focus:ring-2 focus:ring-primary-container/30 disabled:bg-background ${
          fieldError
            ? "border-error"
            : "border-border focus:border-primary-container"
        }`}
      >
        {TASK_STATUS_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {fieldError && (
        <p
          id="task-status-error"
          role="alert"
          className="text-label-sm text-error"
        >
          {fieldError}
        </p>
      )}
      <TaskAssigneeFeedback
        groupId={task.groupId}
        deniedKind={editor.deniedKind}
        showForbiddenPrompt={editor.showForbiddenPrompt}
        isSyncingRole={editor.isSyncingAccess}
        isNetworkError={Boolean(editor.errorState?.isNetworkError)}
        isRefreshingDetail={editor.isRefreshingDetail}
        generalError={editor.errorState?.generalError ?? null}
        savedNotice={editor.savedNotice}
        listRefreshError={editor.listRefreshError}
        forbiddenFallback="Bạn không có quyền cập nhật trạng thái nhiệm vụ này."
        syncLabel="Đồng bộ lại quyền và nhiệm vụ"
        onSyncRole={syncAccess}
        onRefreshDetail={refreshDetail}
      />
    </div>
  );
}

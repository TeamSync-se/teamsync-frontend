"use client";

import { Button } from "@/components/ui/button";
import { TaskAssigneeFeedback } from "@/features/tasks/components/task-assignee-feedback";
import type { TaskDetail } from "@/features/tasks/types";
import { useReassignTaskEditor } from "@/features/tasks/use-reassign-task-editor";
import { errorMessage } from "@/lib/form-errors";

type TaskAssigneeEditorProps = {
  task: TaskDetail;
};

/** Khu vực phân công lại người phụ trách trên màn hình chi tiết nhiệm vụ 6.2 (chỉ dành cho `LEADER`). */
export function TaskAssigneeEditor({ task }: TaskAssigneeEditorProps) {
  const editor = useReassignTaskEditor(task);
  const syncRole = () => void editor.handleSyncRole();
  const refreshDetail = () => void editor.handleRefreshDetail();

  if (!editor.canRenderEditor) {
    if (editor.isGroupNotFound || editor.showForbiddenPrompt) {
      return (
        <div className="mt-2">
          <TaskAssigneeFeedback
            groupId={task.groupId}
            deniedKind={editor.isGroupNotFound ? "not-found" : "forbidden"}
            showForbiddenPrompt={editor.showForbiddenPrompt}
            isSyncingRole={editor.isSyncingRole}
            isNetworkError={false}
            isRefreshingDetail={false}
            generalError={
              editor.isGroupNotFound
                ? editor.groupNotFoundMessage
                : (editor.errorState?.generalError ?? null)
            }
            savedNotice={null}
            onSyncRole={syncRole}
            onRefreshDetail={refreshDetail}
          />
        </div>
      );
    }
    if (editor.revokedNotice) {
      return (
        <p role="alert" className="mt-1 text-label-sm text-error">
          {editor.revokedNotice}
        </p>
      );
    }
    return null;
  }

  const fieldError = editor.errorState?.fieldError ?? null;
  const showReloadMembers =
    editor.members.isError ||
    editor.needsMemberReload ||
    editor.isReloadingMembers;

  return (
    <div className="mt-2 flex min-w-0 flex-col gap-2 border-t border-border pt-2.5">
      <label htmlFor="task-next-assignee" className="text-label-sm text-secondary-text">
        Phân công lại
      </label>
      {editor.isSavedAssigneeFormerMember && (
        <p className="text-label-sm text-secondary-text">
          Người phụ trách hiện tại đã rời nhóm. Chọn thành viên hiện tại để thay thế.
        </p>
      )}
      <select
        id="task-next-assignee"
        value={String(editor.selected.id)}
        disabled={editor.pending || editor.blocked || !editor.membersReady}
        aria-invalid={fieldError ? true : undefined}
        aria-describedby={fieldError ? "task-reassign-error" : undefined}
        onChange={(event) => editor.handleSelectChange(event.target.value)}
        className={`h-10 w-full min-w-0 rounded-md border bg-surface px-3 text-body-md text-primary-text focus:outline-none focus:ring-2 focus:ring-primary-container/30 disabled:bg-background ${
          fieldError ? "border-error" : "border-border focus:border-primary-container"
        }`}
      >
        {!editor.isSelectedInOptions && (
          <option disabled value={String(editor.selected.id)}>
            {editor.isSelectedKnownNonMember
              ? `${editor.selected.fullName} (đã rời nhóm)`
              : editor.selected.fullName}
          </option>
        )}
        {editor.options.map((person) => (
          <option key={person.id} value={String(person.id)}>
            {person.fullName}
          </option>
        ))}
      </select>
      {editor.members.isPending && (
        <p role="status" className="text-label-sm text-secondary-text">
          Đang tải danh sách thành viên...
        </p>
      )}
      {!editor.members.isFetching && editor.members.isSuccess && editor.options.length === 0 && (
        <p className="text-label-sm text-secondary-text">Nhóm chưa có thành viên để phân công.</p>
      )}
      {editor.members.isError && (
        <p role="alert" className="text-label-sm text-error">
          {errorMessage(editor.members.error)}
        </p>
      )}
      {fieldError && (
        <p id="task-reassign-error" role="alert" className="text-label-sm text-error">
          {fieldError}
        </p>
      )}
      {showReloadMembers && (
        <Button
          variant="secondary"
          disabled={editor.pending || editor.members.isFetching}
          className="w-fit"
          onClick={() => void editor.handleReloadMembers()}
        >
          {editor.members.isFetching ? "Đang tải lại..." : "Tải lại thành viên"}
        </Button>
      )}
      <TaskAssigneeFeedback
        groupId={task.groupId}
        deniedKind={editor.deniedKind}
        showForbiddenPrompt={editor.showForbiddenPrompt}
        isSyncingRole={editor.isSyncingRole}
        isNetworkError={Boolean(editor.errorState?.isNetworkError)}
        isRefreshingDetail={editor.isRefreshingDetail}
        generalError={editor.errorState?.generalError ?? null}
        savedNotice={editor.savedNotice}
        onSyncRole={syncRole}
        onRefreshDetail={refreshDetail}
      />
      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant="secondary"
          disabled={!editor.changed || editor.pending || editor.blocked}
          onClick={editor.handleReset}
        >
          Đặt lại
        </Button>
        <Button disabled={!editor.canSave} onClick={() => void editor.handleSave()}>
          {editor.pending ? "Đang lưu..." : "Lưu phân công"}
        </Button>
      </div>
    </div>
  );
}

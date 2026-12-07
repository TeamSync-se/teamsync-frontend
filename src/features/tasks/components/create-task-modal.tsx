"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Textarea } from "@/components/ui/textarea";
import { TaskAssigneeField } from "@/features/tasks/components/task-assignee-field";
import type { SyncRoleResult } from "@/features/tasks/create-task-errors";
import { getTodayInVietnam } from "@/features/tasks/schemas";
import { useCreateTaskForm } from "@/features/tasks/use-create-task-form";

const FORM_ID = "create-task-form";

type CreateTaskModalProps = {
  open: boolean;
  groupId: number;
  groupName: string;
  isSyncingRole: boolean;
  onClose: () => void;
  onCreated: () => void;
  onForbidden: () => void;
  onSyncRole: () => Promise<SyncRoleResult>;
};

/** Modal màn hình 6.3 Tạo nhiệm vụ mới, viết theo mẫu `CreateGroupModal` (FE #7). */
export function CreateTaskModal({
  open,
  groupId,
  groupName,
  isSyncingRole,
  onClose,
  onCreated,
  onForbidden,
  onSyncRole,
}: CreateTaskModalProps) {
  const form = useCreateTaskForm({
    groupId,
    onClose,
    onCreated,
    onForbidden,
    onSyncRole,
  });

  return (
    <Modal
      open={open}
      onClose={form.handleClose}
      title="Tạo nhiệm vụ"
      actions={
        <>
          <Button
            variant="secondary"
            disabled={form.pending}
            onClick={form.handleClose}
          >
            Hủy
          </Button>
          <Button
            type="submit"
            form={FORM_ID}
            disabled={!form.membersReady || form.pending || form.blocked}
          >
            {form.pending ? "Đang tạo..." : "Tạo nhiệm vụ"}
          </Button>
        </>
      }
    >
      <form
        id={FORM_ID}
        onSubmit={form.handleFormSubmit}
        noValidate
        className="flex min-w-0 flex-col gap-4"
      >
        <p className="-mt-2 text-body-md text-secondary-text">
          Không gian làm việc: {groupName}
        </p>
        {form.errors.root && (
          <div
            role="alert"
            className="flex flex-col gap-2 rounded-md bg-error-container p-3 text-body-md text-on-error-container"
          >
            <p>{form.errors.root.message}</p>
            {form.deniedKind === "not-found" && (
              <Link href="/groups" className="w-fit text-label-md underline">
                Quay lại Nhóm của tôi
              </Link>
            )}
            {form.deniedKind === "forbidden" && (
              <Button
                variant="secondary"
                disabled={isSyncingRole}
                className="w-fit"
                onClick={() => void form.handleSyncRoleClick()}
              >
                {isSyncingRole ? "Đang đồng bộ..." : "Đồng bộ lại quyền nhóm"}
              </Button>
            )}
          </div>
        )}
        <Input
          id="task-title"
          label="Tên nhiệm vụ *"
          placeholder="Nhập tên nhiệm vụ cần thực hiện..."
          disabled={form.pending || form.blocked}
          error={form.errors.title?.message}
          {...form.register("title")}
        />
        <Textarea
          id="task-description"
          label="Mô tả"
          rows={3}
          disabled={form.pending || form.blocked}
          placeholder="Mô tả chi tiết yêu cầu, phạm vi và mục tiêu công việc..."
          error={form.errors.description?.message}
          {...form.register("description")}
        />
        <TaskAssigneeField
          registration={form.assigneeReg}
          options={form.options}
          disabled={form.pending || form.blocked || !form.membersReady}
          isFetching={form.members.isFetching}
          isSuccess={form.members.isSuccess}
          isError={form.members.isError}
          isReloading={form.isReloadingMembers}
          loadError={form.members.error}
          fieldError={form.errors.assigneeId}
          disableReload={form.pending}
          onReload={() => void form.handleReloadMembers()}
        />
        <Input
          id="task-due-date"
          type="date"
          label="Thời hạn *"
          min={getTodayInVietnam()}
          max="9999-12-31"
          disabled={form.pending || form.blocked}
          error={form.errors.dueDate?.message}
          {...form.register("dueDate")}
        />
      </form>
    </Modal>
  );
}

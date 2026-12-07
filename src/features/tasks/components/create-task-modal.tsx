"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Textarea } from "@/components/ui/textarea";
import { resolveCreateTaskError, type CreateTaskDeniedKind } from "@/features/tasks/create-task-errors";
import { useCreateTask, useTaskAssigneeOptions } from "@/features/tasks/hooks";
import { createTaskSchema, getTodayInVietnam, toCreateTaskRequest, type CreateTaskFormValues } from "@/features/tasks/schemas";
import { errorMessage } from "@/lib/form-errors";

const FORM_ID = "create-task-form";

type CreateTaskModalProps = {
  open: boolean;
  groupId: number;
  groupName: string;
  isSyncingRole: boolean;
  onClose: () => void;
  onCreated: () => void;
  onSyncRole: () => Promise<boolean>;
};

/** Modal màn hình 6.3 Tạo nhiệm vụ mới, viết theo mẫu `CreateGroupModal` (FE #7). */
export function CreateTaskModal({
  open, groupId, groupName, isSyncingRole, onClose, onCreated, onSyncRole,
}: CreateTaskModalProps) {
  const members = useTaskAssigneeOptions(groupId);
  const createTask = useCreateTask(groupId);
  const mountedRef = useRef(true);
  const submittingRef = useRef(false);
  const [deniedKind, setDeniedKind] = useState<CreateTaskDeniedKind>(null);
  const { register, handleSubmit, setError, clearErrors, formState: { errors, isSubmitting } } =
    useForm<CreateTaskFormValues>({
      resolver: zodResolver(createTaskSchema),
      defaultValues: { title: "", description: "", assigneeId: "", dueDate: "" },
    });

  const options = members.data ?? [];
  const membersReady = members.isSuccess && options.length > 0;
  const pending = isSubmitting || createTask.isPending;
  const blocked = deniedKind !== null;
  const assigneeReg = register("assigneeId", { onChange: () => clearErrors("assigneeId") });

  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);

  useEffect(() => {
    if (!pending) return;
    const blockEscape = (event: Event) => event.preventDefault();
    document.addEventListener("cancel", blockEscape, true);
    return () => document.removeEventListener("cancel", blockEscape, true);
  }, [pending]);

  const handleClose = () => {
    if (submittingRef.current || pending) return;
    onClose();
  };

  const handleFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    if (submittingRef.current || pending || blocked || !membersReady) {
      event.preventDefault();
      return;
    }
    void handleSubmit(async (values) => {
      if (submittingRef.current || !membersReady) return;
      if (!options.some((member) => member.id === Number(values.assigneeId.trim()))) {
        setError("assigneeId", { message: "Chọn một thành viên hiện tại của nhóm" });
        return;
      }
      clearErrors("root");
      submittingRef.current = true;
      try {
        await createTask.mutateAsync(toCreateTaskRequest(values));
        if (mountedRef.current) onCreated();
      } catch (error) {
        if (!mountedRef.current) return;
        const outcome = resolveCreateTaskError(error, setError);
        if (!outcome.unauthorized) setDeniedKind(outcome.deniedKind);
      } finally {
        submittingRef.current = false;
      }
    })(event);
  };

  return (
    <Modal open={open} onClose={handleClose} title="Tạo nhiệm vụ" actions={
      <>
        <Button variant="secondary" disabled={pending} onClick={handleClose}>Hủy</Button>
        <Button type="submit" form={FORM_ID} disabled={!membersReady || pending || blocked}>
          {pending ? "Đang tạo..." : "Tạo nhiệm vụ"}
        </Button>
      </>
    }>
      <form id={FORM_ID} onSubmit={handleFormSubmit} noValidate className="flex min-w-0 flex-col gap-4">
        <p className="-mt-2 text-body-md text-secondary-text">Không gian làm việc: {groupName}</p>
        {errors.root && (
          <div role="alert" className="flex flex-col gap-2 rounded-md bg-error-container p-3 text-body-md text-on-error-container">
            <p>{errors.root.message}</p>
            {deniedKind === "not-found" && <Link href="/groups" className="w-fit text-label-md underline">Quay lại Nhóm của tôi</Link>}
            {deniedKind === "forbidden" && (
              <Button variant="secondary" disabled={isSyncingRole} className="w-fit"
                onClick={() => void onSyncRole().then((ok) => { if (ok && mountedRef.current) { setDeniedKind(null); clearErrors("root"); } })}>
                {isSyncingRole ? "Đang đồng bộ..." : "Đồng bộ lại quyền nhóm"}
              </Button>
            )}
          </div>
        )}
        <Input id="task-title" label="Tên nhiệm vụ *" placeholder="Nhập tên nhiệm vụ cần thực hiện..."
          disabled={pending || blocked} error={errors.title?.message} {...register("title")} />
        <Textarea id="task-description" label="Mô tả" rows={3} disabled={pending || blocked}
          placeholder="Mô tả chi tiết yêu cầu, phạm vi và mục tiêu công việc..."
          error={errors.description?.message} {...register("description")} />
        <div className="flex flex-col gap-1">
          <label htmlFor="task-assignee" className="text-label-md text-primary-text">Người phụ trách *</label>
          <select id="task-assignee" disabled={pending || blocked || !membersReady}
            aria-invalid={errors.assigneeId ? true : undefined}
            aria-describedby={errors.assigneeId ? "task-assignee-error" : undefined}
            className={`h-10 min-w-0 rounded-md border bg-surface px-3 text-body-md text-primary-text focus:outline-none focus:ring-2 focus:ring-primary-container/30 disabled:bg-background ${
              errors.assigneeId ? "border-error" : "border-border focus:border-primary-container"
            }`} {...assigneeReg}>
            <option value="">{members.isPending ? "Đang tải thành viên..." : "Chọn thành viên phụ trách"}</option>
            {options.map((person) => <option key={person.id} value={String(person.id)}>{person.fullName}</option>)}
          </select>
          {errors.assigneeId && <p id="task-assignee-error" className="text-label-sm text-error">{errors.assigneeId.message}</p>}
          {members.isSuccess && options.length === 0 && <p className="text-label-sm text-secondary-text">Nhóm chưa có thành viên để phân công.</p>}
          {members.isError && <p role="alert" className="text-label-sm text-error">{errorMessage(members.error)}</p>}
          {(members.isError || Boolean(errors.assigneeId)) && (
            <Button variant="secondary" disabled={pending || members.isFetching} className="mt-1 w-fit"
              onClick={() => { clearErrors("assigneeId"); void members.refetch(); }}>
              {members.isFetching ? "Đang tải lại..." : "Tải lại thành viên"}
            </Button>
          )}
        </div>
        <Input id="task-due-date" type="date" label="Thời hạn *" min={getTodayInVietnam()} max="9999-12-31"
          disabled={pending || blocked} error={errors.dueDate?.message} {...register("dueDate")} />
      </form>
    </Modal>
  );
}

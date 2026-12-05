"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Textarea } from "@/components/ui/textarea";
import { createTask, getTaskGroupContext } from "@/features/tasks/api";
import { taskKeys, useTaskAssigneeOptions } from "@/features/tasks/hooks";
import type { CreateTaskRequest } from "@/features/tasks/types";
import { ApiError } from "@/lib/api-client";

type FormErrors = Partial<Record<keyof CreateTaskRequest | "general", string>>;
const dateInVietnam = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Asia/Ho_Chi_Minh", year: "numeric", month: "2-digit", day: "2-digit",
});

function errorsForCreate(error: Error | null): FormErrors {
  if (!error) return {};
  if (!(error instanceof ApiError) || error.status === 0) {
    return { general: "Chưa xác định được kết quả. Hãy kiểm tra danh sách trước khi gửi lại." };
  }
  if (error.code !== "VALIDATION_ERROR") return { general: error.message };
  const errors: FormErrors = {};
  for (const { field, message } of error.fieldErrors) {
    if (field === "title" || field === "description" || field === "assigneeId" || field === "dueDate") {
      errors[field] = message || error.message;
    } else {
      errors.general = [errors.general, message.trim()].filter(Boolean).join(" ") || undefined;
    }
  }
  if ("general" in errors && !errors.general) errors.general = error.message;
  return Object.keys(errors).length ? errors : { general: error.message };
}

export function CreateTaskAction({ groupId }: { groupId: number }) {
  const group = getTaskGroupContext(groupId);
  const client = useQueryClient();
  const [open, setOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const sending = useRef(false);
  const mutation = useMutation({
    mutationFn: (body: CreateTaskRequest) => createTask(groupId, body),
    retry: false,
    onSuccess: () => {
      setOpen(false);
      setNotice("Đã tạo nhiệm vụ.");
      void client.invalidateQueries({ queryKey: taskKeys.lists(groupId) });
    },
    onSettled: () => { sending.current = false; },
  });
  const error = mutation.error;
  if (group?.myRole !== "LEADER") {
    if (!(error instanceof ApiError && error.status === 403)) return null;
    return <div role="alert">{error.message} <AccessRecovery error={error} /></div>;
  }
  const denied = error instanceof ApiError && [401, 403, 404].includes(error.status);
  return (
    <div className="flex flex-wrap items-center gap-2">
      {notice && <p role="status" className="text-body-md">{notice}</p>}
      <Button disabled={mutation.isPending || denied} onClick={() => {
        mutation.reset();
        setNotice("");
        setOpen(true);
      }}>Tạo nhiệm vụ</Button>
      {open && (
        <Modal open title="Tạo nhiệm vụ" onClose={() => setOpen(false)}>
          <CreateTaskForm groupId={groupId} groupName={group.name} error={error}
            pending={mutation.isPending} denied={denied} onClose={() => setOpen(false)}
            onSubmit={(body) => {
              if (sending.current || denied) return;
              sending.current = true;
              mutation.mutate(body);
            }} />
        </Modal>
      )}
      {error && !open && <p role="alert">{errorsForCreate(error).general ?? error.message}</p>}
      {!open && <AccessRecovery error={error} />}
    </div>
  );
}

function AccessRecovery({ error }: { error: Error | null }) {
  if (!(error instanceof ApiError)) return null;
  if (error.status === 401) return <Link href="/login">Đăng nhập lại</Link>;
  if (error.status === 404) return <Link href="/groups">Về danh sách nhóm</Link>;
  if (error.status === 403) {
    return <Button variant="secondary" onClick={() => window.location.reload()}>Tải lại quyền nhóm</Button>;
  }
  return null;
}

type CreateTaskFormProps = {
  groupId: number;
  groupName: string;
  error: Error | null;
  pending: boolean;
  denied: boolean;
  onClose: () => void;
  onSubmit: (body: CreateTaskRequest) => void;
};

function CreateTaskForm({ groupId, groupName, error, pending, denied, onClose, onSubmit }: CreateTaskFormProps) {
  const members = useTaskAssigneeOptions(groupId);
  const [localErrors, setLocalErrors] = useState<FormErrors>({});
  const errors = { ...errorsForCreate(error), ...localErrors };
  const options = members.data ?? [];
  const membersReady = members.isSuccess && options.length > 0;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending || denied || !membersReady) return;
    const form = new FormData(event.currentTarget);
    const title = String(form.get("title") ?? "").trim();
    const description = String(form.get("description") ?? "").trim();
    const assigneeId = Number(form.get("assigneeId"));
    const dueDate = String(form.get("dueDate") ?? "");
    const invalid: FormErrors = {};
    if (!title || Array.from(title).length > 255) invalid.title = "Nhập tên nhiệm vụ từ 1 đến 255 ký tự.";
    if (!options.some((member) => member.id === assigneeId)) invalid.assigneeId = "Chọn một thành viên trong nhóm.";
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dueDate)) {
      invalid.dueDate = "Chọn ngày hợp lệ với năm gồm bốn chữ số.";
    } else if (dueDate < dateInVietnam.format(new Date())) {
      invalid.dueDate = "Chọn ngày hôm nay hoặc một ngày sau đó.";
    }
    setLocalErrors(invalid);
    if (!Object.keys(invalid).length) onSubmit({ title, ...(description && { description }), assigneeId, dueDate });
  }

  return (
    <form noValidate onSubmit={submit} className="flex min-w-0 flex-col gap-4">
      <p className="text-body-md text-secondary-text">Nhóm: {groupName}</p>
      <Input disabled={pending} id="task-title" name="title" label="Tên nhiệm vụ *" required error={errors.title} />
      <Textarea disabled={pending} id="task-description" name="description" label="Mô tả" rows={3} error={errors.description} />
      <div className="flex flex-col gap-1">
        <label htmlFor="task-assignee" className="text-label-md">Người phụ trách *</label>
        <select id="task-assignee" name="assigneeId" required disabled={pending || !membersReady}
          defaultValue="" aria-invalid={Boolean(errors.assigneeId)}
          aria-describedby={errors.assigneeId ? "assignee-error" : undefined}
          className="h-10 min-w-0 rounded-md border border-border bg-surface px-3 text-body-md">
          <option value="">{members.isPending ? "Đang tải thành viên…" : "Chọn người phụ trách"}</option>
          {options.map((person) => <option key={person.id} value={person.id}>{person.fullName}</option>)}
        </select>
        {errors.assigneeId && <p id="assignee-error" className="text-label-sm text-error">{errors.assigneeId}</p>}
        {members.isSuccess && !options.length && <p>Nhóm chưa có thành viên để phân công.</p>}
        {members.isError && <p role="alert">Không tải được danh sách thành viên.</p>}
        {(members.isError || errors.assigneeId) && (
          <Button variant="secondary" disabled={pending || members.isFetching} onClick={() => void members.refetch()}>Tải lại thành viên</Button>
        )}
      </div>
      <Input type="date" disabled={pending} max="9999-12-31" id="task-due" name="dueDate" label="Thời hạn *" required
        min={dateInVietnam.format(new Date())} error={errors.dueDate} />
      {errors.general && <p role="alert" className="text-body-md text-error">{errors.general}</p>}
      <AccessRecovery error={error} />
      <div className="flex justify-end gap-2">
        <Button variant="secondary" onClick={onClose}>Hủy</Button>
        <Button type="submit" disabled={!membersReady || pending || denied}>{pending ? "Đang tạo…" : "Tạo nhiệm vụ"}</Button>
      </div>
    </form>
  );
}

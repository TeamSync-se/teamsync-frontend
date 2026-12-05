"use client";

import { useIsMutating, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { getTaskGroupContext, reassignTask } from "@/features/tasks/api";
import { taskKeys, useTaskAssigneeOptions } from "@/features/tasks/hooks";
import type { TaskDetail, TaskMemberOption } from "@/features/tasks/types";
import { ApiError } from "@/lib/api-client";

const roleKey = (groupId: number) => ["groups", groupId, "myRole"] as const;
type CachedRole = "LEADER" | "MEMBER" | "RECHECK" | null;

export function TaskAssigneeEditor({ task }: { task: TaskDetail }) {
  const role = useQuery<CachedRole>({
    queryKey: roleKey(task.groupId),
    queryFn: () => getTaskGroupContext(task.groupId)?.myRole ?? null,
  });
  if (role.data === "RECHECK") {
    return (
      <div className="flex flex-col gap-2">
        <p role="alert">Bạn không còn quyền phân công nhiệm vụ.</p>
        <Button variant="secondary" disabled={role.isFetching} onClick={() => void role.refetch()}>
          Kiểm tra lại quyền nhóm
        </Button>
      </div>
    );
  }
  if (!role.isSuccess || role.data !== "LEADER") return null;
  return <LeaderAssigneeEditor task={task} />;
}

function LeaderAssigneeEditor({ task }: { task: TaskDetail }) {
  const client = useQueryClient();
  const members = useTaskAssigneeOptions(task.groupId);
  const [draft, setDraft] = useState<TaskMemberOption | null>(null);
  const detailKey = taskKeys.detail(task.groupId, task.id);
  const mutationKey = [...detailKey, "reassign"];
  const pending = useIsMutating({ mutationKey }) > 0;
  const mutation = useMutation({
    mutationKey,
    retry: false,
    mutationFn: (assigneeId: number) => reassignTask(task.groupId, task.id, { assigneeId }),
    onSuccess: async (saved) => {
      await client.cancelQueries({ queryKey: detailKey, exact: true });
      client.setQueryData<TaskDetail>(detailKey, (current) => current
        ? { ...current, assignee: saved.assignee, updatedAt: saved.updatedAt }
        : saved);
      void client.invalidateQueries({ queryKey: taskKeys.lists(task.groupId) });
    },
    onError: (error, id) => {
      if (!(error instanceof ApiError)) return;
      if (error.status === 403) {
        const key = roleKey(task.groupId);
        void client.cancelQueries({ queryKey: key, exact: true });
        client.setQueryData<CachedRole>(key, "RECHECK");
      }
      if (error.code === "VALIDATION_ERROR" && error.fieldErrors.some((item) => item.field === "assigneeId")) {
        const key = taskKeys.assignees(task.groupId);
        void client.cancelQueries({ queryKey: key, exact: true });
        client.setQueryData<TaskMemberOption[]>(key, (current) => current?.filter((member) => member.id !== id));
      }
    },
  });
  const apiError = mutation.error instanceof ApiError ? mutation.error : null;
  const validation = apiError?.code === "VALIDATION_ERROR" ? apiError.fieldErrors : [];
  const fieldError = validation.find((item) => item.field === "assigneeId");
  const otherErrors = validation.filter((item) => item.field !== "assigneeId");
  const generalError = otherErrors.length
    ? otherErrors.map((item) => item.message.trim() || apiError?.message).join(" ")
    : !fieldError && (apiError?.message ?? (mutation.isError ? "Không thể lưu phân công. Vui lòng thử lại." : ""));
  const blocked = apiError && [401, 403, 404].includes(apiError.status);
  const selected = draft ?? task.assignee;
  const options = members.data ?? [];
  const available = options.some((item) => item.id === selected.id);
  const changed = selected.id !== task.assignee.id;
  const canSave = members.isSuccess && available && changed && !blocked && !pending;

  function reset() {
    setDraft(null);
    mutation.reset();
  }

  return (
    <div className="flex min-w-0 flex-col gap-2">
      <label htmlFor="next-assignee" className="text-label-sm">Phân công lại</label>
      <select id="next-assignee" value={selected.id}
        disabled={pending || Boolean(blocked) || !members.isSuccess || !options.length}
        aria-invalid={Boolean(fieldError)} aria-describedby={fieldError ? "assignee-error" : undefined}
        className="h-10 w-full min-w-0 rounded-md border border-border bg-surface px-2 text-body-md"
        onChange={(event) => {
          const member = options.find((item) => item.id === Number(event.target.value));
          if (member) setDraft(member);
          mutation.reset();
        }}>
        {!available && <option disabled value={selected.id}>{selected.fullName}</option>}
        {options.map((item) => <option key={item.id} value={item.id}>{item.fullName}</option>)}
      </select>
      {members.isPending && <p role="status">Đang tải thành viên…</p>}
      {members.isSuccess && !options.length && <p>Nhóm chưa có thành viên để chọn.</p>}
      {members.isError && <p role="alert">Không tải được danh sách thành viên.</p>}
      {fieldError && <p id="assignee-error" role="alert" className="text-error">{fieldError.message.trim() || apiError?.message}</p>}
      {(members.isError || fieldError || !options.length && members.isSuccess) && (
        <Button variant="secondary" disabled={members.isFetching || pending}
          onClick={async () => {
            const result = await members.refetch();
            if (fieldError && result.isSuccess && result.data.some((item) => item.id === selected.id)) {
              mutation.reset();
            }
          }}>Tải lại thành viên</Button>
      )}
      {generalError && <p role="alert" className="text-error">{generalError}</p>}
      {apiError?.status === 401 && <Link href="/login">Đăng nhập lại</Link>}
      {apiError?.status === 404 && <Link href={`/groups/${task.groupId}/tasks`}>Về danh sách nhiệm vụ</Link>}
      {apiError?.status === 0 && <Button variant="secondary" onClick={() =>
        void client.invalidateQueries({ queryKey: detailKey, exact: true })}>Tải lại chi tiết để kiểm tra</Button>}
      {mutation.isSuccess && <p role="status">Đã lưu người phụ trách.</p>}
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" disabled={!changed || pending || Boolean(blocked)} onClick={reset}>Đặt lại</Button>
        <Button disabled={!canSave} onClick={() => {
          if (canSave && !client.isMutating({ mutationKey })) {
            mutation.mutate(selected.id, { onSuccess: () => setDraft(null) });
          }
        }}>{pending ? "Đang lưu…" : "Lưu phân công"}</Button>
      </div>
    </div>
  );
}

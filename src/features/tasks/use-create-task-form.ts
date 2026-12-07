"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useForm } from "react-hook-form";
import {
  resolveCreateTaskError,
  type CreateTaskDeniedKind,
  type SyncRoleResult,
} from "@/features/tasks/create-task-errors";
import { useCreateTask, useTaskAssigneeOptions } from "@/features/tasks/hooks";
import {
  createTaskSchema,
  toCreateTaskRequest,
  type CreateTaskFormValues,
} from "@/features/tasks/schemas";

type UseCreateTaskFormParams = {
  groupId: number;
  onClose: () => void;
  onCreated: () => void;
  onForbidden: () => void;
  onSyncRole: () => Promise<SyncRoleResult>;
};

/** Quản lý trạng thái biểu mẫu, tải thành viên, đồng bộ quyền và gửi tạo nhiệm vụ mới. */
export function useCreateTaskForm({
  groupId,
  onClose,
  onCreated,
  onForbidden,
  onSyncRole,
}: UseCreateTaskFormParams) {
  const members = useTaskAssigneeOptions(groupId);
  const createTask = useCreateTask(groupId);
  const mountedRef = useRef(true);
  const submittingRef = useRef(false);
  const [deniedKind, setDeniedKind] = useState<CreateTaskDeniedKind>(null);
  const [isReloadingMembers, setIsReloadingMembers] = useState(false);
  const {
    register,
    handleSubmit,
    getValues,
    setValue,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<CreateTaskFormValues>({
    resolver: zodResolver(createTaskSchema),
    defaultValues: { title: "", description: "", assigneeId: "", dueDate: "" },
  });

  const options = members.data ?? [];
  const membersReady =
    members.isSuccess && !members.isFetching && options.length > 0;
  const pending = isSubmitting || createTask.isPending;
  const blocked = deniedKind !== null;
  const assigneeReg = register("assigneeId", {
    onChange: () => clearErrors("assigneeId"),
  });

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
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

  const handleReloadMembers = async () => {
    setIsReloadingMembers(true);
    try {
      const result = await members.refetch();
      if (!mountedRef.current) return;
      if (result.isSuccess) {
        const selected = getValues("assigneeId").trim();
        if (selected && !result.data.some((m) => String(m.id) === selected)) {
          setValue("assigneeId", "");
        }
      }
      clearErrors("assigneeId");
    } finally {
      if (mountedRef.current) setIsReloadingMembers(false);
    }
  };

  const handleSyncRoleClick = async () => {
    const result = await onSyncRole();
    if (!mountedRef.current) return;
    if (result.status === "leader") {
      setDeniedKind(null);
      clearErrors("root");
    } else if (result.status === "not-found") {
      setDeniedKind("not-found");
      setError("root", { message: result.message });
    } else if (result.status === "error") {
      setError("root", { message: result.message });
    }
  };

  const handleFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    if (submittingRef.current || pending || blocked || !membersReady) {
      event.preventDefault();
      return;
    }
    clearErrors("root");
    void handleSubmit(async (values) => {
      if (submittingRef.current || !membersReady) return;
      if (!options.some((m) => m.id === Number(values.assigneeId.trim()))) {
        setError("assigneeId", {
          type: "server",
          message: "Chọn một thành viên hiện tại của nhóm",
        });
        return;
      }
      submittingRef.current = true;
      try {
        await createTask.mutateAsync(toCreateTaskRequest(values));
        if (mountedRef.current) onCreated();
      } catch (error) {
        if (!mountedRef.current) return;
        const outcome = resolveCreateTaskError(error, setError);
        if (!outcome.unauthorized) {
          setDeniedKind(outcome.deniedKind);
          if (outcome.deniedKind === "forbidden") onForbidden();
        }
      } finally {
        submittingRef.current = false;
      }
    })(event);
  };

  return {
    register,
    assigneeReg,
    errors,
    members,
    options,
    membersReady,
    pending,
    blocked,
    deniedKind,
    isReloadingMembers,
    handleClose,
    handleReloadMembers,
    handleSyncRoleClick,
    handleFormSubmit,
  };
}

"use client";

import { useIsMutating, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import {
  classifyRoleSyncResult,
  isNotFoundApiError,
} from "@/features/tasks/create-task-errors";
import {
  taskKeys,
  useReassignTask,
  useTaskAssigneeOptions,
  useTaskGroupContext,
} from "@/features/tasks/hooks";
import {
  clearGroupReassignForbidden,
  isGroupReassignForbidden,
  markGroupReassignForbidden,
  resolveReassignTaskError,
  type ReassignTaskErrorState,
} from "@/features/tasks/reassign-task-errors";
import type { TaskDetail, TaskMemberOption } from "@/features/tasks/types";

const REVOKED_ASSIGN_MESSAGE =
  "Bạn không còn quyền phân công nhiệm vụ trong nhóm này.";

export type TaskSectionSaveOutcome =
  | "saved"
  | "saved-unchanged"
  | "unchanged"
  | "failed"
  | "not-found"
  | "unauthorized";

/** Quản lý quyền nhóm, danh sách thành viên, lựa chọn nháp và gửi PATCH phân công lại (FE #18). */
export function useReassignTaskEditor(task: TaskDetail) {
  const queryClient = useQueryClient();
  const groupQuery = useTaskGroupContext(task.groupId);
  const members = useTaskAssigneeOptions(task.groupId);
  const reassignMutation = useReassignTask(task.groupId, task.id);
  const detailKey = taskKeys.detail(task.groupId, task.id);
  const isMutating =
    useIsMutating({ mutationKey: [...detailKey, "reassign"] }) > 0;

  const mountedRef = useRef(true);
  const submittingRef = useRef(false);
  const [draft, setDraft] = useState<TaskMemberOption | null>(null);
  const [invalidIds, setInvalidIds] = useState<number[]>([]);
  const [needsMemberReload, setNeedsMemberReload] = useState(false);
  const [isReloadingMembers, setIsReloadingMembers] = useState(false);
  const [isRefreshingDetail, setIsRefreshingDetail] = useState(false);
  const [errorState, setErrorState] = useState<ReassignTaskErrorState | null>(
    null,
  );
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [listRefreshError, setListRefreshError] = useState<string | null>(null);
  const [revokedNotice, setRevokedNotice] = useState<string | null>(null);
  const [localForbiddenAt, setLocalForbiddenAt] = useState<number | null>(null);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const isGroupNotFound =
    groupQuery.isError && isNotFoundApiError(groupQuery.error);
  const groupNotFoundMessage = isGroupNotFound
    ? groupQuery.error.message.trim() ||
      "Không tìm thấy nhóm hoặc bạn không thuộc nhóm này."
    : null;
  const roleBlockedBy403 =
    (localForbiddenAt !== null &&
      groupQuery.dataUpdatedAt === localForbiddenAt) ||
    isGroupReassignForbidden(task.groupId, groupQuery.dataUpdatedAt);
  const hasLeaderData =
    groupQuery.data?.myRole === "LEADER" && !isGroupNotFound;
  const canRenderEditor =
    hasLeaderData &&
    (!roleBlockedBy403 || draft !== null || localForbiddenAt !== null);
  const showForbiddenPrompt = hasLeaderData && roleBlockedBy403;

  const options = members.data ?? [];
  const selected = draft ?? task.assignee;
  const isSelectedInOptions = options.some((item) => item.id === selected.id);
  const isSavedAssigneeFormerMember =
    members.isSuccess && !options.some((item) => item.id === task.assignee.id);
  const isSelectedKnownNonMember = members.isSuccess && !isSelectedInOptions;
  const membersReady =
    members.isSuccess && !members.isFetching && options.length > 0;
  const pending = isMutating || reassignMutation.isPending;
  const deniedKind = errorState?.deniedKind ?? null;
  const blocked = deniedKind !== null || roleBlockedBy403;
  const changed = selected.id !== task.assignee.id;
  const canReset =
    canRenderEditor &&
    !blocked &&
    !pending &&
    (changed || Boolean(errorState?.fieldError));
  const canSave =
    membersReady &&
    isSelectedInOptions &&
    !invalidIds.includes(selected.id) &&
    changed &&
    !blocked &&
    !pending;

  const handleSelectChange = (rawId: string) => {
    const chosen = options.find((item) => String(item.id) === rawId);
    if (!chosen || blocked) return;
    setSavedNotice(null);
    setListRefreshError(null);
    setErrorState(null);
    setNeedsMemberReload(false);
    setDraft(chosen.id === task.assignee.id ? null : chosen);
  };

  const handleReset = () => {
    if (blocked || pending) return;
    setDraft(null);
    setErrorState(null);
    setNeedsMemberReload(false);
    setSavedNotice(null);
    setListRefreshError(null);
  };

  const clearSavedNotice = () => {
    setSavedNotice(null);
  };

  const handleReloadMembers = async () => {
    setIsReloadingMembers(true);
    try {
      const result = await members.refetch();
      if (!mountedRef.current) return;
      if (result.isSuccess) {
        setNeedsMemberReload(false);
        setInvalidIds((prev) =>
          prev.filter((id) => !result.data.some((m) => m.id === id)),
        );
        if (
          errorState?.fieldError &&
          result.data.some((m) => m.id === selected.id)
        ) {
          setErrorState(null);
        }
      } else if (result.isError) {
        setErrorState((prev) => (prev ? { ...prev, fieldError: null } : null));
      }
    } finally {
      if (mountedRef.current) setIsReloadingMembers(false);
    }
  };

  const handleSyncRole = async () => {
    const outcome = classifyRoleSyncResult(await groupQuery.refetch());
    if (!mountedRef.current) return;
    if (outcome.status === "leader") {
      clearGroupReassignForbidden(task.groupId);
      setLocalForbiddenAt(null);
      setRevokedNotice(null);
      setErrorState(null);
    } else if (outcome.status === "forbidden") {
      clearGroupReassignForbidden(task.groupId);
      setLocalForbiddenAt(null);
      setDraft(null);
      setErrorState(null);
      setRevokedNotice(REVOKED_ASSIGN_MESSAGE);
    } else if (outcome.status === "not-found") {
      setErrorState({
        unauthorized: false,
        deniedKind: "not-found",
        isNetworkError: false,
        fieldError: null,
        generalError: outcome.message,
      });
    } else if (outcome.status === "error") {
      setErrorState({
        unauthorized: false,
        deniedKind: "forbidden",
        isNetworkError: false,
        fieldError: null,
        generalError: outcome.message,
      });
    }
  };

  const handleSave = async (): Promise<TaskSectionSaveOutcome> => {
    if (submittingRef.current || !canSave) return "unchanged";
    const targetGroupId = task.groupId;
    const targetTaskId = task.id;
    const targetDetailKey = taskKeys.detail(targetGroupId, targetTaskId);
    const attemptedId = selected.id;
    setSavedNotice(null);
    setListRefreshError(null);
    setErrorState(null);
    submittingRef.current = true;
    try {
      const saved = await reassignMutation.mutateAsync({
        assigneeId: attemptedId,
      });
      await queryClient.cancelQueries({
        queryKey: targetDetailKey,
        exact: true,
      });
      const previous = queryClient.getQueryData<TaskDetail>(targetDetailKey);
      const didChange =
        !previous ||
        previous.assignee.id !== saved.assignee.id ||
        previous.updatedAt !== saved.updatedAt;
      queryClient.setQueryData<TaskDetail>(targetDetailKey, (current) =>
        current
          ? { ...current, assignee: saved.assignee, updatedAt: saved.updatedAt }
          : saved,
      );
      if (didChange) {
        void queryClient
          .invalidateQueries(
            { queryKey: taskKeys.lists(targetGroupId) },
            { throwOnError: true },
          )
          .catch(() => {
            if (mountedRef.current) {
              setListRefreshError(
                "Đã lưu người phụ trách, nhưng chưa làm mới được danh sách nhiệm vụ.",
              );
            }
          });
      }
      if (!mountedRef.current) return "saved";
      setDraft(null);
      setNeedsMemberReload(false);
      setInvalidIds((prev) => prev.filter((id) => id !== saved.assignee.id));
      setSavedNotice(didChange ? "Đã cập nhật người phụ trách." : null);
      return didChange ? "saved" : "saved-unchanged";
    } catch (error) {
      if (!mountedRef.current) return "failed";
      const resolved = resolveReassignTaskError(error);
      if (resolved.unauthorized) return "unauthorized";
      setErrorState(resolved);
      if (resolved.deniedKind === "forbidden") {
        markGroupReassignForbidden(targetGroupId, groupQuery.dataUpdatedAt);
        setLocalForbiddenAt(groupQuery.dataUpdatedAt);
      }
      if (resolved.fieldError) {
        setNeedsMemberReload(true);
        setInvalidIds((prev) =>
          prev.includes(attemptedId) ? prev : [...prev, attemptedId],
        );
      }
      return resolved.deniedKind === "not-found" ? "not-found" : "failed";
    } finally {
      submittingRef.current = false;
    }
  };

  const handleRefreshDetail = async () => {
    setIsRefreshingDetail(true);
    try {
      await queryClient.refetchQueries({ queryKey: detailKey, exact: true });
      if (!mountedRef.current) return;
      const latest = queryClient.getQueryData<TaskDetail>(detailKey);
      if (latest && draft && latest.assignee.id === draft.id) {
        void queryClient
          .invalidateQueries(
            { queryKey: taskKeys.lists(task.groupId) },
            { throwOnError: true },
          )
          .catch(() => {
            if (mountedRef.current) {
              setListRefreshError(
                "Đã lưu người phụ trách, nhưng chưa làm mới được danh sách nhiệm vụ.",
              );
            }
          });
        setDraft(null);
        setErrorState(null);
        setSavedNotice("Đã cập nhật người phụ trách.");
      }
    } finally {
      if (mountedRef.current) setIsRefreshingDetail(false);
    }
  };

  return {
    canRenderEditor,
    showForbiddenPrompt,
    revokedNotice,
    isGroupNotFound,
    groupNotFoundMessage,
    isSyncingRole: groupQuery.isFetching,
    members,
    options,
    selected,
    isSelectedInOptions,
    isSavedAssigneeFormerMember,
    isSelectedKnownNonMember,
    needsMemberReload,
    isReloadingMembers,
    isRefreshingDetail,
    membersReady,
    pending,
    blocked,
    changed,
    canReset,
    canSave,
    deniedKind,
    errorState,
    savedNotice,
    listRefreshError,
    handleSelectChange,
    handleReset,
    clearSavedNotice,
    handleReloadMembers,
    handleSyncRole,
    handleSave,
    handleRefreshDetail,
  };
}

export type ReassignTaskEditorState = ReturnType<typeof useReassignTaskEditor>;

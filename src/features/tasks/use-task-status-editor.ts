"use client";

import { useIsMutating, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import {
  classifyRoleSyncResult,
  isNotFoundApiError,
  isUnauthorizedApiError,
  roleSyncErrorMessage,
} from "@/features/tasks/create-task-errors";
import {
  taskKeys,
  useTaskGroupContext,
  useUpdateTaskStatus,
} from "@/features/tasks/hooks";
import type { TaskDetail, TaskStatus } from "@/features/tasks/types";
import {
  clearTaskStatusForbidden,
  isTaskStatusForbidden,
  markTaskStatusForbidden,
  resolveUpdateTaskStatusError,
  type TaskStatusForbiddenSnapshot,
  type UpdateTaskStatusErrorState,
} from "@/features/tasks/update-task-status-errors";
import type { TaskSectionSaveOutcome } from "@/features/tasks/use-reassign-task-editor";
import { useCurrentUser } from "@/lib/current-user";
import { errorMessage } from "@/lib/form-errors";

const REVOKED_STATUS_MESSAGE =
  "Bạn không còn quyền cập nhật trạng thái nhiệm vụ này.";

const VALID_STATUSES: ReadonlySet<string> = new Set<TaskStatus>([
  "TODO",
  "IN_PROGRESS",
  "DONE",
]);

function isTaskStatus(value: string): value is TaskStatus {
  return VALID_STATUSES.has(value);
}

/** Quản lý quyền, lựa chọn nháp, đặt lại, đồng bộ 403 và gửi PATCH cập nhật trạng thái (FE #19). */
export function useTaskStatusEditor(task: TaskDetail) {
  const queryClient = useQueryClient();
  const groupQuery = useTaskGroupContext(task.groupId);
  const currentUserQuery = useCurrentUser();
  const updateStatusMutation = useUpdateTaskStatus(task.groupId, task.id);
  const detailKey = taskKeys.detail(task.groupId, task.id);
  const isMutating =
    useIsMutating({ mutationKey: [...detailKey, "status"] }) > 0;

  const mountedRef = useRef(true);
  const submittingRef = useRef(false);
  const [draft, setDraft] = useState<TaskStatus | null>(null);
  const [isSyncingAccess, setIsSyncingAccess] = useState(false);
  const [isRefreshingDetail, setIsRefreshingDetail] = useState(false);
  const [errorState, setErrorState] =
    useState<UpdateTaskStatusErrorState | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [listRefreshError, setListRefreshError] = useState<string | null>(null);
  const [revokedNotice, setRevokedNotice] = useState<string | null>(null);
  const [localForbidden, setLocalForbidden] =
    useState<TaskStatusForbiddenSnapshot | null>(null);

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
  const isLeader = !isGroupNotFound && groupQuery.data?.myRole === "LEADER";
  const isMember = !isGroupNotFound && groupQuery.data?.myRole === "MEMBER";
  const currentUserId = currentUserQuery.data?.id;
  const isResolvingPermission =
    !isGroupNotFound &&
    (groupQuery.isPending || (isMember && currentUserQuery.isPending));
  const permissionLoadError =
    !isGroupNotFound && groupQuery.isError && !groupQuery.data
      ? errorMessage(groupQuery.error)
      : isMember && currentUserQuery.isError && !currentUserQuery.data
        ? errorMessage(currentUserQuery.error)
        : null;
  const isAssignedMember =
    isMember &&
    currentUserId !== undefined &&
    task.assignee.id === currentUserId;
  const hasPermission = isLeader || isAssignedMember;

  const currentSnapshot: TaskStatusForbiddenSnapshot = {
    groupUpdatedAt: groupQuery.dataUpdatedAt,
    assigneeId: task.assignee.id,
    detailUpdatedAt: task.updatedAt,
  };
  const blockedBy403 =
    (localForbidden !== null &&
      localForbidden.groupUpdatedAt === currentSnapshot.groupUpdatedAt &&
      localForbidden.assigneeId === currentSnapshot.assigneeId &&
      localForbidden.detailUpdatedAt === currentSnapshot.detailUpdatedAt) ||
    isTaskStatusForbidden(task.groupId, task.id, currentSnapshot);

  const canRenderEditor =
    hasPermission &&
    (!blockedBy403 || draft !== null || localForbidden !== null);
  const showForbiddenPrompt = hasPermission && blockedBy403;

  const selected = draft ?? task.status;
  const pending = isMutating || updateStatusMutation.isPending;
  const deniedKind = errorState?.deniedKind ?? null;
  const blocked = deniedKind !== null || blockedBy403;
  const changed = selected !== task.status;
  const hasFieldError = Boolean(errorState?.fieldError);
  const canReset = canRenderEditor && !blocked && !pending && (changed || hasFieldError);
  const canSave = hasPermission && changed && !blocked && !pending;

  const handleSelectChange = (rawStatus: string) => {
    if (!isTaskStatus(rawStatus) || blocked) return;
    setSavedNotice(null);
    setListRefreshError(null);
    setErrorState(null);
    setDraft(rawStatus === task.status ? null : rawStatus);
  };

  const handleReset = () => {
    if (blocked || pending) return;
    setDraft(null);
    setSavedNotice(null);
    setListRefreshError(null);
    setErrorState(null);
  };

  const clearSavedNotice = () => {
    setSavedNotice(null);
  };

  const handleRetryPermission = async () => {
    if (groupQuery.isError && !groupQuery.data) {
      await groupQuery.refetch();
    }
    if (currentUserQuery.isError && !currentUserQuery.data) {
      await currentUserQuery.refetch();
    }
  };

  const handleSyncAccess = async () => {
    setIsSyncingAccess(true);
    try {
      const [groupResult, userResult] = await Promise.all([
        groupQuery.refetch(),
        currentUserId === undefined ? currentUserQuery.refetch() : Promise.resolve(null),
      ]);
      if (!mountedRef.current) return;

      const roleOutcome = classifyRoleSyncResult(groupResult);
      if (roleOutcome.status === "unauthorized") return;
      if (userResult?.isError && isUnauthorizedApiError(userResult.error)) return;
      if (roleOutcome.status === "not-found") {
        setErrorState({
          unauthorized: false,
          deniedKind: "not-found",
          isNetworkError: false,
          fieldError: null,
          generalError: roleOutcome.message,
        });
        return;
      }
      if (roleOutcome.status === "error") {
        setErrorState({
          unauthorized: false,
          deniedKind: "forbidden",
          isNetworkError: false,
          fieldError: null,
          generalError: roleOutcome.message,
        });
        return;
      }
      if (roleOutcome.status !== "leader" && userResult?.isError) {
        setErrorState({
          unauthorized: false,
          deniedKind: "forbidden",
          isNetworkError: false,
          fieldError: null,
          generalError: roleSyncErrorMessage(userResult.error),
        });
        return;
      }

      try {
        await queryClient.refetchQueries(
          { queryKey: detailKey, exact: true },
          { throwOnError: true },
        );
      } catch (detailError) {
        if (!mountedRef.current) return;
        const resolvedDetailError = resolveUpdateTaskStatusError(detailError);
        if (resolvedDetailError.unauthorized) return;
        setErrorState({
          unauthorized: false,
          deniedKind:
            resolvedDetailError.deniedKind === "not-found"
              ? "not-found"
              : "forbidden",
          isNetworkError: false,
          fieldError: null,
          generalError:
            resolvedDetailError.generalError ??
            "Không thể đồng bộ lại chi tiết nhiệm vụ.",
        });
        return;
      }
      if (!mountedRef.current) return;

      const refreshedDetail = queryClient.getQueryData<TaskDetail>(detailKey);
      const refreshedUserId =
        userResult && userResult.isSuccess ? userResult.data.id : currentUserId;
      const stillAllowed =
        roleOutcome.status === "leader" ||
        (refreshedDetail !== undefined &&
          refreshedUserId !== undefined &&
          refreshedDetail.assignee.id === refreshedUserId);

      clearTaskStatusForbidden(task.groupId, task.id);
      setLocalForbidden(null);
      setErrorState(null);
      if (stillAllowed) {
        setRevokedNotice(null);
      } else {
        setDraft(null);
        setSavedNotice(null);
        setRevokedNotice(REVOKED_STATUS_MESSAGE);
      }
    } finally {
      if (mountedRef.current) setIsSyncingAccess(false);
    }
  };

  const handleSave = async (): Promise<TaskSectionSaveOutcome> => {
    if (submittingRef.current || !canSave) return "unchanged";
    const targetGroupId = task.groupId;
    const targetTaskId = task.id;
    const targetDetailKey = taskKeys.detail(targetGroupId, targetTaskId);
    const attemptedStatus = selected;
    setSavedNotice(null);
    setListRefreshError(null);
    setErrorState(null);
    submittingRef.current = true;
    try {
      const saved = await updateStatusMutation.mutateAsync({
        status: attemptedStatus,
      });
      await queryClient.cancelQueries({
        queryKey: targetDetailKey,
        exact: true,
      });
      const previous = queryClient.getQueryData<TaskDetail>(targetDetailKey);
      const didChange =
        !previous ||
        previous.status !== saved.status ||
        previous.updatedAt !== saved.updatedAt;
      queryClient.setQueryData<TaskDetail>(targetDetailKey, (current) =>
        current
          ? { ...current, status: saved.status, updatedAt: saved.updatedAt }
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
                "Trạng thái đã được lưu, nhưng chưa làm mới được danh sách nhiệm vụ.",
              );
            }
          });
      }
      if (!mountedRef.current) return didChange ? "saved" : "saved-unchanged";
      setDraft(null);
      setSavedNotice(didChange ? "Đã cập nhật trạng thái nhiệm vụ." : null);
      return didChange ? "saved" : "saved-unchanged";
    } catch (error) {
      if (!mountedRef.current) return "failed";
      const resolved = resolveUpdateTaskStatusError(error);
      if (resolved.unauthorized) return "unauthorized";
      setErrorState(resolved);
      if (resolved.deniedKind === "forbidden") {
        const latest = queryClient.getQueryData<TaskDetail>(targetDetailKey);
        const latestSnapshot: TaskStatusForbiddenSnapshot = {
          groupUpdatedAt: groupQuery.dataUpdatedAt,
          assigneeId: latest?.assignee.id ?? task.assignee.id,
          detailUpdatedAt: latest?.updatedAt ?? task.updatedAt,
        };
        markTaskStatusForbidden(targetGroupId, targetTaskId, latestSnapshot);
        setLocalForbidden(latestSnapshot);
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
      if (latest && draft && latest.status === draft) {
        void queryClient
          .invalidateQueries(
            { queryKey: taskKeys.lists(task.groupId) },
            { throwOnError: true },
          )
          .catch(() => {
            if (mountedRef.current) {
              setListRefreshError(
                "Trạng thái đã được lưu, nhưng chưa làm mới được danh sách nhiệm vụ.",
              );
            }
          });
        setDraft(null);
        setErrorState(null);
        setSavedNotice("Đã cập nhật trạng thái nhiệm vụ.");
      }
    } finally {
      if (mountedRef.current) setIsRefreshingDetail(false);
    }
  };

  return {
    canRenderEditor,
    showForbiddenPrompt,
    isResolvingPermission,
    permissionLoadError,
    isRetryingPermission: groupQuery.isFetching || currentUserQuery.isFetching,
    revokedNotice,
    isGroupNotFound,
    groupNotFoundMessage,
    isSyncingAccess: isSyncingAccess || groupQuery.isFetching,
    isRefreshingDetail,
    selected,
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
    handleRetryPermission,
    handleSyncAccess,
    handleSave,
    handleRefreshDetail,
  };
}

export type TaskStatusEditorState = ReturnType<typeof useTaskStatusEditor>;

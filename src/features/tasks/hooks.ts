"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  createTask,
  getGroupTasks,
  getTaskAssigneeOptions,
  getTaskDetail,
  getTaskGroupContext,
  reassignTask,
  updateTaskStatus,
} from "@/features/tasks/api";
import { DEFAULT_TASK_PAGE_SIZE } from "@/features/tasks/constants";
import { normalizeTaskListQuery } from "@/features/tasks/format";
import type {
  CreateTaskRequest,
  NormalizedTaskListQuery,
  ReassignTaskRequest,
  TaskListQuery,
  TaskStatus,
  UpdateTaskStatusRequest,
} from "@/features/tasks/types";

export const taskKeys = {
  all: (groupId: number | null) => ["groups", groupId, "tasks"] as const,
  lists: (groupId: number | null) => [...taskKeys.all(groupId), "list"] as const,
  list: (groupId: number | null, query: NormalizedTaskListQuery) =>
    [...taskKeys.lists(groupId), query] as const,
  detail: (groupId: number | null, taskId: number | null) =>
    [...taskKeys.all(groupId), "detail", taskId] as const,
  assignees: (groupId: number | null) =>
    [...taskKeys.all(groupId), "assignees"] as const,
  groupContext: (groupId: number | null) =>
    [...taskKeys.all(groupId), "group-context"] as const,
};

/** Lấy danh sách nhiệm vụ của nhóm theo truy vấn hiện hành. */
export function useGroupTasks(
  groupId: number | null,
  query: TaskListQuery = {},
) {
  const normalized = normalizeTaskListQuery(query);

  return useQuery({
    queryKey: taskKeys.list(groupId, normalized),
    queryFn: ({ signal }) => {
      if (groupId === null) {
        throw new Error("Mã nhóm không hợp lệ.");
      }
      return getGroupTasks(groupId, normalized, { signal });
    },
    enabled: groupId !== null,
  });
}

/** Đọc hoặc tải bù trang đầu không lọc của nhóm để phân biệt nhóm vốn trống với lọc không khớp. */
export function useGroupUnfilteredTasks(
  groupId: number | null,
  enabled: boolean,
) {
  const baseQuery = normalizeTaskListQuery({
    page: 0,
    size: DEFAULT_TASK_PAGE_SIZE,
  });

  return useQuery({
    queryKey: taskKeys.list(groupId, baseQuery),
    queryFn: ({ signal }) => {
      if (groupId === null) {
        throw new Error("Mã nhóm không hợp lệ.");
      }
      return getGroupTasks(groupId, baseQuery, { signal });
    },
    enabled: groupId !== null && enabled,
  });
}

/** Lấy danh sách thành viên hiện tại của nhóm cho bộ lọc và chọn người phụ trách. */
export function useTaskAssigneeOptions(groupId: number | null) {
  return useQuery({
    queryKey: taskKeys.assignees(groupId),
    queryFn: ({ signal }) => {
      if (groupId === null) {
        throw new Error("Mã nhóm không hợp lệ.");
      }
      return getTaskAssigneeOptions(groupId, { signal });
    },
    enabled: groupId !== null,
  });
}

/** Lấy thông tin tên nhóm và vai trò `myRole` hiện tại của người gọi trong nhóm. */
export function useTaskGroupContext(groupId: number | null) {
  return useQuery({
    queryKey: taskKeys.groupContext(groupId),
    queryFn: ({ signal }) => {
      if (groupId === null) {
        throw new Error("Mã nhóm không hợp lệ.");
      }
      return getTaskGroupContext(groupId, { signal });
    },
    enabled: groupId !== null,
    retry: false,
  });
}

/** Tạo nhiệm vụ mới trong nhóm (tắt tự động retry để không gửi trùng POST). */
export function useCreateTask(groupId: number) {
  return useMutation({
    mutationFn: (body: CreateTaskRequest) => createTask(groupId, body),
    retry: false,
  });
}

/** Phân công lại người phụ trách nhiệm vụ (tắt tự động retry để không gửi trùng PATCH). */
export function useReassignTask(groupId: number, taskId: number) {
  return useMutation({
    mutationKey: [...taskKeys.detail(groupId, taskId), "reassign"],
    mutationFn: (body: ReassignTaskRequest) =>
      reassignTask(groupId, taskId, body),
    retry: false,
  });
}

/** Cập nhật trạng thái nhiệm vụ (tắt tự động retry để không gửi trùng PATCH). */
export function useUpdateTaskStatus(groupId: number, taskId: number) {
  return useMutation({
    mutationKey: [...taskKeys.detail(groupId, taskId), "status"],
    mutationFn: (body: UpdateTaskStatusRequest) =>
      updateTaskStatus(groupId, taskId, body),
    retry: false,
  });
}

/** Lấy chi tiết một nhiệm vụ trong nhóm. */
export function useTaskDetail(
  groupId: number | null,
  taskId: number | null,
) {
  return useQuery({
    queryKey: taskKeys.detail(groupId, taskId),
    queryFn: ({ signal }) => {
      if (groupId === null || taskId === null) {
        throw new Error("Đường dẫn nhiệm vụ không hợp lệ.");
      }
      return getTaskDetail(groupId, taskId, { signal });
    },
    enabled: groupId !== null && taskId !== null,
  });
}

/** Quản lý trạng thái tìm kiếm (debounce), lọc kết hợp và phân trang cho danh sách nhiệm vụ. */
export function useTaskListFilters() {
  const [searchInput, setSearchInput] = useState("");
  const [appliedQ, setAppliedQ] = useState("");
  const [status, setStatus] = useState<TaskStatus | undefined>(undefined);
  const [assigneeId, setAssigneeId] = useState<number | undefined>(undefined);
  const [page, setPage] = useState(0);
  const [focusDirection, setFocusDirection] = useState<"prev" | "next" | null>(
    null,
  );
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearFocusDirection = useCallback(() => setFocusDirection(null), []);

  function clearPendingTimer() {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }

  useEffect(() => clearPendingTimer, []);

  function handleSearchChange(nextValue: string) {
    setSearchInput(nextValue);
    setFocusDirection(null);
    clearPendingTimer();
    if (nextValue.trim() === "") {
      setAppliedQ("");
      setPage(0);
      return;
    }
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      setAppliedQ(nextValue);
      setPage(0);
    }, 250);
  }

  function handleStatusChange(nextStatus: TaskStatus | undefined) {
    setStatus(nextStatus);
    setFocusDirection(null);
    setPage(0);
  }

  function handleAssigneeChange(nextAssigneeId: number | undefined) {
    setAssigneeId(nextAssigneeId);
    setFocusDirection(null);
    setPage(0);
  }

  function handlePageChange(nextPage: number, direction?: "prev" | "next") {
    setFocusDirection(direction ?? null);
    setPage(nextPage);
  }

  function clearAllFilters() {
    clearPendingTimer();
    setSearchInput("");
    setAppliedQ("");
    setStatus(undefined);
    setAssigneeId(undefined);
    setFocusDirection(null);
    setPage(0);
  }

  const hasActiveFilters =
    appliedQ.trim() !== "" ||
    status !== undefined ||
    assigneeId !== undefined;

  return {
    searchInput,
    appliedQ,
    status,
    assigneeId,
    page,
    focusDirection,
    clearFocusDirection,
    hasActiveFilters,
    handleSearchChange,
    handleStatusChange,
    handleAssigneeChange,
    handlePageChange,
    clearAllFilters,
  };
}

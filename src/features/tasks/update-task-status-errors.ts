import {
  isNotFoundApiError,
  isUnauthorizedApiError,
} from "@/features/tasks/create-task-errors";
import { ApiError } from "@/lib/api-client";
import { errorMessage } from "@/lib/form-errors";
import { clearSession } from "@/lib/session";

export type TaskStatusDeniedKind = "forbidden" | "not-found" | null;

export type UpdateTaskStatusErrorState = {
  unauthorized: boolean;
  deniedKind: TaskStatusDeniedKind;
  isNetworkError: boolean;
  fieldError: string | null;
  generalError: string | null;
};

export type TaskStatusForbiddenSnapshot = {
  groupUpdatedAt: number;
  assigneeId: number;
  detailUpdatedAt: string;
};

/** Mốc dữ liệu của từng nhiệm vụ khi thao tác cập nhật trạng thái vừa bị backend từ chối bằng `403`. */
const forbiddenStatusByTask = new Map<string, TaskStatusForbiddenSnapshot>();

function statusTaskKey(groupId: number, taskId: number): string {
  return `${groupId}:${taskId}`;
}

export function markTaskStatusForbidden(
  groupId: number,
  taskId: number,
  snapshot: TaskStatusForbiddenSnapshot,
): void {
  forbiddenStatusByTask.set(statusTaskKey(groupId, taskId), snapshot);
}

export function clearTaskStatusForbidden(
  groupId: number,
  taskId: number,
): void {
  forbiddenStatusByTask.delete(statusTaskKey(groupId, taskId));
}

export function isTaskStatusForbidden(
  groupId: number,
  taskId: number,
  snapshot: TaskStatusForbiddenSnapshot,
): boolean {
  const marked = forbiddenStatusByTask.get(statusTaskKey(groupId, taskId));
  return (
    marked !== undefined &&
    marked.groupUpdatedAt === snapshot.groupUpdatedAt &&
    marked.assigneeId === snapshot.assigneeId &&
    marked.detailUpdatedAt === snapshot.detailUpdatedAt
  );
}

/**
 * Ánh xạ lỗi từ `PATCH /api/groups/{groupId}/tasks/{taskId}/status` sang lỗi trường `status`
 * hoặc lỗi chung, khớp mục 8 của `docs/api/tasks.md` và Acceptance Criteria của FE #19.
 */
export function resolveUpdateTaskStatusError(
  error: unknown,
): UpdateTaskStatusErrorState {
  if (isUnauthorizedApiError(error)) {
    clearSession();
    return {
      unauthorized: true,
      deniedKind: null,
      isNetworkError: false,
      fieldError: null,
      generalError: null,
    };
  }

  if (
    error instanceof ApiError &&
    (error.status === 403 || error.code === "FORBIDDEN")
  ) {
    return {
      unauthorized: false,
      deniedKind: "forbidden",
      isNetworkError: false,
      fieldError: null,
      generalError:
        error.message.trim() ||
        "Bạn không có quyền cập nhật trạng thái nhiệm vụ này.",
    };
  }

  if (isNotFoundApiError(error)) {
    return {
      unauthorized: false,
      deniedKind: "not-found",
      isNetworkError: false,
      fieldError: null,
      generalError:
        error.message.trim() || "Không tìm thấy nhóm hoặc nhiệm vụ này.",
    };
  }

  if (!(error instanceof ApiError) || error.status === 0) {
    return {
      unauthorized: false,
      deniedKind: null,
      isNetworkError: true,
      fieldError: null,
      generalError:
        "Chưa xác định được kết quả do mất kết nối. Hãy tải lại chi tiết để kiểm tra trước khi gửi lại.",
    };
  }

  if (error.code === "VALIDATION_ERROR") {
    const statusItems = error.fieldErrors.filter(
      (item) => item.field === "status",
    );
    const unmappedItems = error.fieldErrors.filter(
      (item) => item.field !== "status",
    );
    const statusMsg = statusItems
      .map((item) => item.message.trim())
      .filter(Boolean)
      .join(" ");
    const unmappedMsg = unmappedItems
      .map((item) => item.message.trim())
      .filter(Boolean)
      .join(" ");
    const fallback = errorMessage(error).trim() || "Dữ liệu không hợp lệ.";
    return {
      unauthorized: false,
      deniedKind: null,
      isNetworkError: false,
      fieldError: statusItems.length > 0 ? statusMsg || fallback : null,
      generalError:
        unmappedItems.length > 0 || statusItems.length === 0
          ? unmappedMsg || fallback
          : null,
    };
  }

  return {
    unauthorized: false,
    deniedKind: null,
    isNetworkError: false,
    fieldError: null,
    generalError:
      errorMessage(error).trim() ||
      "Không thể cập nhật trạng thái nhiệm vụ. Vui lòng thử lại.",
  };
}

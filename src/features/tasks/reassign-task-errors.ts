import {
  isNotFoundApiError,
  isUnauthorizedApiError,
} from "@/features/tasks/create-task-errors";
import { ApiError } from "@/lib/api-client";
import { errorMessage } from "@/lib/form-errors";
import { clearSession } from "@/lib/session";

export type ReassignDeniedKind = "forbidden" | "not-found" | null;

export type ReassignTaskErrorState = {
  unauthorized: boolean;
  deniedKind: ReassignDeniedKind;
  isNetworkError: boolean;
  fieldError: string | null;
  generalError: string | null;
};

/** Mốc `dataUpdatedAt` của `groupContext` khi một thao tác phân công trong nhóm vừa nhận `403`. */
const forbiddenGroupUpdatedAt = new Map<number, number>();

export function markGroupReassignForbidden(
  groupId: number,
  dataUpdatedAt: number,
): void {
  forbiddenGroupUpdatedAt.set(groupId, dataUpdatedAt);
}

export function clearGroupReassignForbidden(groupId: number): void {
  forbiddenGroupUpdatedAt.delete(groupId);
}

export function isGroupReassignForbidden(
  groupId: number,
  dataUpdatedAt: number,
): boolean {
  const markedAt = forbiddenGroupUpdatedAt.get(groupId);
  return markedAt !== undefined && markedAt === dataUpdatedAt;
}

/**
 * Ánh xạ lỗi từ `PATCH /api/groups/{groupId}/tasks/{taskId}/assignee` sang lỗi trường `assigneeId`
 * hoặc lỗi chung, khớp mục 7 của `docs/api/tasks.md` và Acceptance Criteria của FE #18.
 */
export function resolveReassignTaskError(
  error: unknown,
): ReassignTaskErrorState {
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
        "Bạn không còn quyền phân công nhiệm vụ trong nhóm này.",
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
    const assigneeItems = error.fieldErrors.filter(
      (item) => item.field === "assigneeId",
    );
    const unmappedItems = error.fieldErrors.filter(
      (item) => item.field !== "assigneeId",
    );
    const assigneeMsg = assigneeItems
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
      fieldError: assigneeItems.length > 0 ? assigneeMsg || fallback : null,
      generalError:
        unmappedItems.length > 0 || assigneeItems.length === 0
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
      errorMessage(error).trim() || "Không thể lưu phân công. Vui lòng thử lại.",
  };
}

import type { UseFormSetError } from "react-hook-form";
import type { CreateTaskFormValues } from "@/features/tasks/schemas";
import type { TaskGroupContext } from "@/features/tasks/types";
import { ApiError } from "@/lib/api-client";
import { applyFieldErrors, errorMessage } from "@/lib/form-errors";
import { clearSession } from "@/lib/session";

const FORM_FIELDS = ["title", "description", "assigneeId", "dueDate"] as const;

export type CreateTaskDeniedKind = "forbidden" | "not-found" | null;

export type CreateTaskErrorOutcome = {
  unauthorized: boolean;
  deniedKind: CreateTaskDeniedKind;
};

export type SyncRoleResult =
  | { status: "leader" }
  | { status: "forbidden" }
  | { status: "not-found"; message: string }
  | { status: "unauthorized" }
  | { status: "error"; message: string };

export function isUnauthorizedApiError(error: unknown): error is ApiError {
  return (
    error instanceof ApiError &&
    (error.status === 401 || error.code === "UNAUTHORIZED")
  );
}

export function isNotFoundApiError(error: unknown): error is ApiError {
  return (
    error instanceof ApiError &&
    (error.status === 404 || error.code === "NOT_FOUND")
  );
}

export function findNotFoundApiError(
  ...errors: ReadonlyArray<unknown>
): ApiError | null {
  for (const err of errors) {
    if (isNotFoundApiError(err)) return err;
  }
  return null;
}

export function roleSyncErrorMessage(error: unknown): string {
  if (!(error instanceof ApiError) || error.status === 0) {
    return "Không thể đồng bộ quyền nhóm do mất kết nối. Vui lòng thử lại.";
  }
  return (
    error.message.trim() ||
    "Không thể đồng bộ quyền nhóm lúc này. Vui lòng thử lại."
  );
}

/** Phân loại kết quả `groupQuery.refetch()` khi đồng bộ lại quyền nhóm sau lỗi `403`. */
export function classifyRoleSyncResult(result: {
  isError: boolean;
  isSuccess: boolean;
  data?: TaskGroupContext;
  error: unknown;
}): SyncRoleResult {
  if (result.isError || !result.isSuccess) {
    if (isUnauthorizedApiError(result.error)) {
      return { status: "unauthorized" };
    }
    if (isNotFoundApiError(result.error)) {
      return {
        status: "not-found",
        message:
          result.error.message.trim() ||
          "Không tìm thấy nhóm hoặc bạn không thuộc nhóm này.",
      };
    }
    return { status: "error", message: roleSyncErrorMessage(result.error) };
  }
  return result.data?.myRole === "LEADER"
    ? { status: "leader" }
    : { status: "forbidden" };
}

/**
 * Ánh xạ lỗi từ `POST /api/groups/{groupId}/tasks` vào đúng trường form hoặc hộp lỗi chung,
 * khớp mục 3 của `docs/api/tasks.md` và Acceptance Criteria của FE #17.
 */
export function resolveCreateTaskError(
  error: unknown,
  setError: UseFormSetError<CreateTaskFormValues>,
): CreateTaskErrorOutcome {
  if (isUnauthorizedApiError(error)) {
    // `apiFetch` đã gọi `clearSession()` và chuyển về `/login?next=...` theo chuẩn FE #5.
    clearSession();
    return { unauthorized: true, deniedKind: null };
  }

  if (
    error instanceof ApiError &&
    (error.status === 403 || error.code === "FORBIDDEN")
  ) {
    setError("root", {
      message:
        error.message.trim() || "Bạn không có quyền thực hiện thao tác này.",
    });
    return { unauthorized: false, deniedKind: "forbidden" };
  }

  if (isNotFoundApiError(error)) {
    setError("root", {
      message:
        error.message.trim() ||
        "Không tìm thấy nhóm hoặc bạn không thuộc nhóm này.",
    });
    return { unauthorized: false, deniedKind: "not-found" };
  }

  if (!(error instanceof ApiError) || error.status === 0) {
    setError("root", {
      message:
        "Chưa xác định được kết quả do mất kết nối. Hãy kiểm tra danh sách trước khi gửi lại.",
    });
    return { unauthorized: false, deniedKind: null };
  }

  if (error.code === "VALIDATION_ERROR") {
    const mapped = applyFieldErrors(error, setError, FORM_FIELDS);
    const unmappedItems = error.fieldErrors.filter(
      (item) => !(FORM_FIELDS as readonly string[]).includes(item.field),
    );
    const unmappedMessage = unmappedItems
      .map((item) => item.message.trim())
      .filter(Boolean)
      .join(" ");
    if (unmappedItems.length > 0 || !mapped) {
      setError("root", {
        message:
          unmappedMessage ||
          errorMessage(error).trim() ||
          "Dữ liệu không hợp lệ.",
      });
    }
    return { unauthorized: false, deniedKind: null };
  }

  setError("root", { message: errorMessage(error) });
  return { unauthorized: false, deniedKind: null };
}

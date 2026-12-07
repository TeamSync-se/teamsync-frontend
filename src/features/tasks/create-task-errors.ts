import type { UseFormSetError } from "react-hook-form";
import type { CreateTaskFormValues } from "@/features/tasks/schemas";
import { ApiError } from "@/lib/api-client";
import { applyFieldErrors, errorMessage } from "@/lib/form-errors";
import { clearSession } from "@/lib/session";

const FORM_FIELDS = ["title", "description", "assigneeId", "dueDate"] as const;

export type CreateTaskDeniedKind = "forbidden" | "not-found" | null;

export type CreateTaskErrorOutcome = {
  unauthorized: boolean;
  deniedKind: CreateTaskDeniedKind;
};

/**
 * Ánh xạ lỗi từ `POST /api/groups/{groupId}/tasks` vào đúng trường form hoặc hộp lỗi chung,
 * khớp mục 3 của `docs/api/tasks.md` và Acceptance Criteria của FE #17.
 */
export function resolveCreateTaskError(
  error: unknown,
  setError: UseFormSetError<CreateTaskFormValues>,
): CreateTaskErrorOutcome {
  if (
    error instanceof ApiError &&
    (error.status === 401 || error.code === "UNAUTHORIZED")
  ) {
    // `apiFetch` đã gọi `clearSession()` và chuyển về `/login?next=...` theo chuẩn FE #5.
    clearSession();
    return { unauthorized: true, deniedKind: null };
  }

  if (
    error instanceof ApiError &&
    (error.status === 403 || error.code === "FORBIDDEN")
  ) {
    setError("root", { message: error.message });
    return { unauthorized: false, deniedKind: "forbidden" };
  }

  if (
    error instanceof ApiError &&
    (error.status === 404 || error.code === "NOT_FOUND")
  ) {
    setError("root", { message: error.message });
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
    const unmapped = error.fieldErrors
      .filter(
        (item) => !(FORM_FIELDS as readonly string[]).includes(item.field),
      )
      .map((item) => item.message.trim())
      .filter(Boolean)
      .join(" ");
    if (unmapped || !mapped) {
      setError("root", { message: unmapped || errorMessage(error) });
    }
    return { unauthorized: false, deniedKind: null };
  }

  setError("root", { message: errorMessage(error) });
  return { unauthorized: false, deniedKind: null };
}

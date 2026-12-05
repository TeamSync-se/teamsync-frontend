import type { FieldValues, Path, UseFormSetError } from "react-hook-form";
import { ApiError } from "@/lib/api-client";

/**
 * Đưa lỗi `errors` của backend xuống đúng ô nhập.
 * Trả `false` khi không gắn được vào ô nào, để form hiện thông báo chung.
 */
export function applyFieldErrors<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
  fields: readonly Path<T>[],
): boolean {
  if (!(error instanceof ApiError)) return false;
  let applied = false;
  for (const { field, message } of error.fieldErrors) {
    const name = fields.find((item) => item === field);
    if (name) {
      setError(name, { type: "server", message });
      applied = true;
    }
  }
  return applied;
}

export function errorMessage(error: unknown): string {
  return error instanceof ApiError
    ? error.message
    : "Đã có lỗi xảy ra. Vui lòng thử lại.";
}

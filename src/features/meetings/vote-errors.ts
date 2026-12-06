import { ApiError } from "@/lib/api-client";
import { clearSession } from "@/lib/session";

export type ResolvedSubmitVotesError = {
  message: string;
  fieldMessages: string[];
  redirectToLogin: boolean;
  shouldRefetch: boolean;
};

/** Xóa cookie phiên đăng nhập ở phía client khi gặp lỗi 401. */
export function clearMeetingAuthCookie(): void {
  clearSession();
}

/** Kiểm tra lỗi trả về từ API có phải 401 UNAUTHORIZED hay không. */
export function isUnauthorizedApiError(error: unknown): boolean {
  return (
    error instanceof ApiError &&
    (error.status === 401 || error.code === "UNAUTHORIZED")
  );
}

/** Ánh xạ mã lỗi từ `POST /api/groups/{groupId}/meetings/{meetingId}/votes` sang hành động UI. */
export function resolveSubmitVotesError(
  error: unknown,
): ResolvedSubmitVotesError {
  if (!(error instanceof ApiError)) {
    return {
      message: "Đã có lỗi xảy ra khi gửi bình chọn. Vui lòng thử lại.",
      fieldMessages: [],
      redirectToLogin: false,
      shouldRefetch: false,
    };
  }

  if (isUnauthorizedApiError(error)) {
    return {
      message: error.message,
      fieldMessages: [],
      redirectToLogin: true,
      shouldRefetch: false,
    };
  }

  if (
    error.code === "MEETING_ALREADY_CONFIRMED" ||
    error.status === 409 ||
    error.code === "FORBIDDEN" ||
    error.status === 403
  ) {
    return {
      message: error.message,
      fieldMessages: [],
      redirectToLogin: false,
      shouldRefetch: true,
    };
  }

  if (error.code === "VALIDATION_ERROR") {
    return {
      message: error.message,
      fieldMessages: error.fieldErrors.map((item) => item.message),
      redirectToLogin: false,
      shouldRefetch: false,
    };
  }

  return {
    message: error.message,
    fieldMessages: [],
    redirectToLogin: false,
    shouldRefetch: false,
  };
}

import { isUnauthorizedApiError } from "@/features/meetings/vote-errors";
import { ApiError } from "@/lib/api-client";

export type ResolvedConfirmMeetingError = {
  formError: string | null;
  slotError: string | null;
  externalLinkError: string | null;
  redirectToLogin: boolean;
  shouldRefetch: boolean;
  refreshExpiredSlots: boolean;
  isAlreadyConfirmed: boolean;
  isForbidden: boolean;
};

const EMPTY_ERROR: ResolvedConfirmMeetingError = {
  formError: null,
  slotError: null,
  externalLinkError: null,
  redirectToLogin: false,
  shouldRefetch: false,
  refreshExpiredSlots: false,
  isAlreadyConfirmed: false,
  isForbidden: false,
};

function trimTrailingDot(message: string): string {
  return message.trim().replace(/\.+$/, "");
}

/** Ánh xạ lỗi từ API `POST /api/groups/{groupId}/meetings/{meetingId}/confirm` sang trạng thái hiển thị. */
export function resolveConfirmMeetingError(
  error: unknown,
): ResolvedConfirmMeetingError {
  if (!(error instanceof ApiError)) {
    return {
      ...EMPTY_ERROR,
      formError: "Đã có lỗi xảy ra khi chốt lịch họp. Vui lòng thử lại.",
    };
  }

  if (isUnauthorizedApiError(error)) {
    return {
      ...EMPTY_ERROR,
      formError: error.message,
      redirectToLogin: true,
    };
  }

  if (error.code === "FORBIDDEN" || error.status === 403) {
    return {
      ...EMPTY_ERROR,
      formError:
        error.message || "Bạn không có quyền chốt lịch cuộc họp này.",
      shouldRefetch: true,
      isForbidden: true,
    };
  }

  if (error.code === "MEETING_ALREADY_CONFIRMED" || error.status === 409) {
    return {
      ...EMPTY_ERROR,
      formError: error.message || "Cuộc họp đã được chốt lịch trước đó.",
      shouldRefetch: true,
      isAlreadyConfirmed: true,
    };
  }

  if (error.code === "VALIDATION_ERROR") {
    let slotError: string | null = null;
    let externalLinkError: string | null = null;
    let formError: string | null = null;

    for (const item of error.fieldErrors) {
      if (item.field === "confirmedSlotId") {
        slotError = slotError ?? item.message;
      } else if (item.field === "externalLink") {
        externalLinkError = externalLinkError ?? item.message;
      } else {
        formError = formError ?? item.message;
      }
    }

    if (!slotError && !externalLinkError && !formError) {
      formError = error.message;
    }

    return {
      ...EMPTY_ERROR,
      formError,
      slotError,
      externalLinkError,
    };
  }

  if (error.code === "INVALID_SLOT_SELECTION") {
    return {
      ...EMPTY_ERROR,
      slotError: `${trimTrailingDot(error.message)}. Vui lòng chọn khung giờ khác.`,
      shouldRefetch: true,
    };
  }

  if (error.code === "INVALID_TIME_SLOT") {
    return {
      ...EMPTY_ERROR,
      slotError: `${trimTrailingDot(error.message)}. Vui lòng chọn khung giờ khác.`,
      refreshExpiredSlots: true,
    };
  }

  if (error.code === "NOT_FOUND" || error.status === 404) {
    return {
      ...EMPTY_ERROR,
      formError: error.message,
      shouldRefetch: true,
    };
  }

  return {
    ...EMPTY_ERROR,
    formError: error.message,
  };
}

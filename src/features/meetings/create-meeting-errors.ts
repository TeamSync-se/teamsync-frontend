import type { UseFormSetError } from "react-hook-form";
import type { CreateMeetingFormValues } from "@/features/meetings/create-meeting-schema";
import { ApiError } from "@/lib/api-client";

export type CreateMeetingErrorState = {
  formError: string | null;
  participantsError: string | null;
  timeSlotsError: string | null;
  redirectToLogin: boolean;
};

const SLOT_SUBFIELD_PATTERN = /^timeSlots\[(\d+)\]\.(startTime|endTime)$/;
const SLOT_ITEM_PATTERN = /^timeSlots\[(\d+)\]$/;
const PARTICIPANT_FIELD_PATTERN = /^invitedUserIds(?:\[\d+\])?$/;

function clearAuthCookie(): void {
  if (typeof document === "undefined") return;
  document.cookie = "teamsync_token=; Path=/; Max-Age=0; SameSite=Lax";
}

/** Ánh xạ lỗi từ API `POST /api/groups/{groupId}/meetings` vào đúng trường hoặc khối trên biểu mẫu. */
export function resolveCreateMeetingApiError(
  error: unknown,
  setFieldError: UseFormSetError<CreateMeetingFormValues>,
): CreateMeetingErrorState {
  if (!(error instanceof ApiError)) {
    return {
      formError: "Đã có lỗi xảy ra. Vui lòng thử lại.",
      participantsError: null,
      timeSlotsError: null,
      redirectToLogin: false,
    };
  }

  if (error.status === 401 || error.code === "UNAUTHORIZED") {
    clearAuthCookie();
    return {
      formError: error.message,
      participantsError: null,
      timeSlotsError: null,
      redirectToLogin: true,
    };
  }

  if (error.code === "INVALID_TIME_SLOT") {
    return {
      formError: null,
      participantsError: null,
      timeSlotsError: error.message,
      redirectToLogin: false,
    };
  }

  if (error.code === "INVALID_PARTICIPANT") {
    return {
      formError: null,
      participantsError: error.message,
      timeSlotsError: null,
      redirectToLogin: false,
    };
  }

  if (error.code === "VALIDATION_ERROR") {
    return applyValidationFieldErrors(error, setFieldError);
  }

  return {
    formError: error.message,
    participantsError: null,
    timeSlotsError: null,
    redirectToLogin: false,
  };
}

function applyValidationFieldErrors(
  error: ApiError,
  setFieldError: UseFormSetError<CreateMeetingFormValues>,
): CreateMeetingErrorState {
  let participantsError: string | null = null;
  let timeSlotsError: string | null = null;
  let unmappedMessage: string | null = null;

  for (const fieldError of error.fieldErrors) {
    const { field, message } = fieldError;
    if (
      field === "title" ||
      field === "description" ||
      field === "externalLink"
    ) {
      setFieldError(field, { type: "server", message });
      continue;
    }

    const slotSubfield = SLOT_SUBFIELD_PATTERN.exec(field);
    if (slotSubfield) {
      const index = Number(slotSubfield[1]);
      const prop = slotSubfield[2] as "startTime" | "endTime";
      setFieldError(`timeSlots.${index}.${prop}`, { type: "server", message });
      continue;
    }

    const slotItem = SLOT_ITEM_PATTERN.exec(field);
    if (slotItem) {
      const index = Number(slotItem[1]);
      setFieldError(`timeSlots.${index}.startTime`, {
        type: "server",
        message,
      });
      continue;
    }

    if (field === "timeSlots") {
      timeSlotsError = timeSlotsError ?? message;
      continue;
    }

    if (PARTICIPANT_FIELD_PATTERN.test(field)) {
      participantsError = participantsError ?? message;
      continue;
    }

    unmappedMessage = unmappedMessage ?? message;
  }

  const hasAnyError =
    error.fieldErrors.length > 0 ||
    participantsError !== null ||
    timeSlotsError !== null;

  return {
    formError:
      unmappedMessage ?? (hasAnyError ? null : error.message),
    participantsError,
    timeSlotsError,
    redirectToLogin: false,
  };
}

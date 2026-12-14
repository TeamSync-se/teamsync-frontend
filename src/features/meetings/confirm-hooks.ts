"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { resolveConfirmMeetingError } from "@/features/meetings/confirm-errors";
import {
  isTimeSlotExpired,
  validateExternalMeetingLink,
} from "@/features/meetings/format";
import { useConfirmMeeting } from "@/features/meetings/hooks";
import type {
  ConfirmMeetingInput,
  MeetingDetail,
  MeetingVotesSummary,
} from "@/features/meetings/types";
import { clearMeetingAuthCookie } from "@/features/meetings/vote-errors";

/** Tạo nội dung ghi chú QĐ07 cho khối chọn khung giờ chính thức. */
export function buildConfirmAdvisoryNotice(votes?: MeetingVotesSummary): string {
  if (!votes || votes.totalVoted === 0) {
    return "Chưa có thành viên nào bình chọn. Theo quy định QĐ07, người tổ chức hoặc Trưởng nhóm có thể chọn bất kỳ khung giờ hợp lệ nào chưa kết thúc để chốt lịch chính thức.";
  }
  const suggestedNumbers = votes.timeSlots
    .map((slot, index) => ({ slot, number: index + 1 }))
    .filter(({ slot }) => slot.isSuggested && slot.voteCount > 0);
  if (suggestedNumbers.length === 0) {
    return "Chưa có khung giờ nào được gợi ý. Theo quy định QĐ07, bạn có thể chủ động chọn bất kỳ khung giờ hợp lệ nào chưa kết thúc để chốt lịch.";
  }
  const labels = suggestedNumbers
    .map(({ number }) => `Khung giờ ${number}`)
    .join(", ");
  const topCount = suggestedNumbers[0].slot.voteCount;
  return `${labels} đang có số phiếu cao nhất (${topCount}/${votes.totalInvited} thành viên). Gợi ý chỉ mang tính tham khảo (QĐ07); bạn có toàn quyền chọn bất kỳ khung giờ nào chưa kết thúc.`;
}

/** Sao chép văn bản vào clipboard, có fallback khi Clipboard API bị chặn. */
export async function copyTextSafely(text: string): Promise<boolean> {
  if (
    typeof navigator !== "undefined" &&
    navigator.clipboard &&
    typeof navigator.clipboard.writeText === "function"
  ) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback sang execCommand khi Clipboard API bị chặn.
    }
  }

  if (typeof document === "undefined") return false;
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  let copied = false;
  try {
    copied = document.execCommand("copy");
  } catch {
    copied = false;
  } finally {
    document.body.removeChild(textarea);
  }
  return copied;
}

/** Tạo payload chốt lịch theo quy tắc mục 8 của hợp đồng API `meetings.md`. */
export function buildConfirmMeetingInput(
  confirmedSlotId: number,
  rawExternalLink: string,
  initialExternalLink: string | null,
): ConfirmMeetingInput {
  const trimmed = rawExternalLink.trim();
  const initialTrimmed = (initialExternalLink ?? "").trim();

  if (trimmed === initialTrimmed) {
    return { confirmedSlotId };
  }

  if (trimmed === "") {
    return { confirmedSlotId, externalLink: "" };
  }

  return { confirmedSlotId, externalLink: trimmed };
}

export type ConfirmStatusNotice = {
  tone: "info" | "error";
  message: string;
};

type UseConfirmMeetingFormParams = {
  groupId: number;
  meeting: MeetingDetail;
  onConfirmed: (confirmed: MeetingDetail) => void;
  onRefresh: () => void;
  onStatusNotice?: (notice: ConfirmStatusNotice) => void;
};

/** Quản lý chọn khung giờ, kiểm tra `externalLink` và gửi yêu cầu chốt lịch họp (màn hình 5.4). */
export function useConfirmMeetingForm({
  groupId,
  meeting,
  onConfirmed,
  onRefresh,
  onStatusNotice,
}: UseConfirmMeetingFormParams) {
  const router = useRouter();
  const confirmMutation = useConfirmMeeting(groupId, meeting.id);
  const submittingRef = useRef(false);
  const [selectedSlotId, setSelectedSlotId] = useState<number | null>(null);
  const [draftExternalLink, setDraftExternalLink] = useState<string | null>(
    null,
  );
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [formError, setFormError] = useState<string | null>(null);
  const [slotError, setSlotError] = useState<string | null>(null);
  const [externalLinkError, setExternalLinkError] = useState<string | null>(
    null,
  );

  useEffect(() => {
    const timer = setInterval(() => {
      setNowMs(Date.now());
    }, 30_000);
    return () => clearInterval(timer);
  }, []);

  const externalLink = draftExternalLink ?? meeting.externalLink ?? "";

  const expiredSlotIds = new Set<number>();
  for (const slot of meeting.timeSlots) {
    if (isTimeSlotExpired(slot.endTime, nowMs)) {
      expiredSlotIds.add(slot.id);
    }
  }

  const effectiveSelectedSlotId =
    selectedSlotId !== null && !expiredSlotIds.has(selectedSlotId)
      ? selectedSlotId
      : null;

  const hasSelectableSlot = meeting.timeSlots.some(
    (slot) => !expiredSlotIds.has(slot.id),
  );

  const selectSlot = (slotId: number) => {
    if (confirmMutation.isPending || expiredSlotIds.has(slotId)) return;
    setSlotError(null);
    setFormError(null);
    setSelectedSlotId(slotId);
  };

  const changeExternalLink = (value: string) => {
    setExternalLinkError(null);
    setFormError(null);
    setDraftExternalLink(value);
  };

  const submitConfirm = async () => {
    if (submittingRef.current || confirmMutation.isPending) return;

    const currentNow = Date.now();
    setNowMs(currentNow);
    setFormError(null);
    setSlotError(null);
    setExternalLinkError(null);

    let hasClientError = false;
    const chosenSlot =
      effectiveSelectedSlotId !== null
        ? meeting.timeSlots.find((item) => item.id === effectiveSelectedSlotId)
        : undefined;

    if (!chosenSlot) {
      setSlotError("Vui lòng chọn một khung giờ chính thức để chốt lịch.");
      hasClientError = true;
    } else if (isTimeSlotExpired(chosenSlot.endTime, currentNow)) {
      setSelectedSlotId(null);
      setSlotError(
        "Khung giờ được chọn đã kết thúc. Vui lòng chọn khung giờ khác.",
      );
      hasClientError = true;
    }

    const linkValidationMessage = validateExternalMeetingLink(externalLink);
    if (linkValidationMessage) {
      setExternalLinkError(linkValidationMessage);
      hasClientError = true;
    }

    if (hasClientError || !chosenSlot) return;

    submittingRef.current = true;
    try {
      const confirmed = await confirmMutation.mutateAsync(
        buildConfirmMeetingInput(
          chosenSlot.id,
          externalLink,
          meeting.externalLink,
        ),
      );
      onConfirmed(confirmed);
    } catch (error) {
      const resolved = resolveConfirmMeetingError(error);
      if (resolved.redirectToLogin) {
        clearMeetingAuthCookie();
        router.replace("/login");
        return;
      }
      setFormError(resolved.formError);
      setSlotError(resolved.slotError);
      setExternalLinkError(resolved.externalLinkError);
      if (resolved.isAlreadyConfirmed && resolved.formError) {
        onStatusNotice?.({ tone: "info", message: resolved.formError });
      } else if (resolved.isForbidden && resolved.formError) {
        onStatusNotice?.({ tone: "error", message: resolved.formError });
      }
      if (resolved.refreshExpiredSlots) {
        setNowMs(Date.now());
      }
      if (resolved.shouldRefetch) {
        onRefresh();
      }
    } finally {
      submittingRef.current = false;
    }
  };

  return {
    selectedSlotId: effectiveSelectedSlotId,
    externalLink,
    expiredSlotIds,
    hasSelectableSlot,
    isPending: confirmMutation.isPending,
    formError,
    slotError,
    externalLinkError,
    selectSlot,
    changeExternalLink,
    submitConfirm,
  };
}

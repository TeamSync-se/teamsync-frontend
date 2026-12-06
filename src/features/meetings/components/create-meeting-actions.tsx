"use client";

import { CheckCircle2, Info, Vote } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

type CreateMeetingActionsProps = {
  groupId: number;
  formError: string | null;
  successMessage: string | null;
  isSubmitting: boolean;
  isPendingSubmit: boolean;
  submitDisabled?: boolean;
};

/** Hộp thông báo trạng thái, ghi chú Milestone 1 và cặp nút Hủy / Tạo cuộc họp. */
export function CreateMeetingActions({
  groupId,
  formError,
  successMessage,
  isSubmitting,
  isPendingSubmit,
  submitDisabled = false,
}: CreateMeetingActionsProps) {
  return (
    <div className="flex flex-col gap-4">
      {formError ? (
        <div
          role="alert"
          className="rounded-lg border border-error-container bg-error-container px-4 py-3 text-body-md text-on-error-container"
        >
          {formError}
        </div>
      ) : null}

      {successMessage ? (
        <div
          role="status"
          className="flex items-center gap-2.5 rounded-lg border border-primary-fixed-dim bg-primary-subtle px-4 py-3 text-body-md text-primary-container"
        >
          <CheckCircle2 className="size-5 shrink-0" aria-hidden="true" />
          <span>{successMessage}</span>
        </div>
      ) : null}

      <div className="flex items-start gap-2.5 rounded-lg border border-border bg-surface p-3.5 text-secondary-text">
        <Info
          className="mt-0.5 size-5 shrink-0 text-primary-container"
          aria-hidden="true"
        />
        <p className="text-body-md">
          Sau khi tạo, cuộc họp sẽ chuyển sang trạng thái chờ các thành viên
          bình chọn thời gian. (Phạm vi Milestone 1 chưa bao gồm cảnh báo trùng
          lịch và gửi email mời tự động.)
        </p>
      </div>

      <div className="flex flex-col-reverse items-center justify-end gap-3 sm:flex-row">
        <Link
          href={`/groups/${groupId}/meetings`}
          className="inline-flex h-10 w-full items-center justify-center rounded-md border border-border bg-surface px-5 text-label-md text-primary-text transition-colors hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container/30 sm:w-auto"
        >
          Hủy
        </Link>
        <Button
          type="submit"
          disabled={isSubmitting || submitDisabled}
          className="w-full px-6 sm:w-auto"
        >
          <Vote className="size-4" aria-hidden="true" />
          {isPendingSubmit ? "Đang tạo cuộc họp..." : "Tạo cuộc họp"}
        </Button>
      </div>
    </div>
  );
}

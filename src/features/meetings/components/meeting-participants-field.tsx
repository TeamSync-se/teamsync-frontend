"use client";

import { AlertCircle, CheckSquare, RefreshCw, Square } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { MeetingParticipantCard } from "@/features/meetings/components/meeting-participant-card";
import type { MeetingMemberOption } from "@/features/meetings/types";

type MeetingParticipantsFieldProps = {
  members: MeetingMemberOption[];
  selectedOtherIds: number[];
  isPending: boolean;
  isError: boolean;
  isRetrying: boolean;
  errorMessage?: string;
  serverError?: string | null;
  disabled?: boolean;
  onRetry: () => void;
  onToggleMember: (memberId: number) => void;
  onToggleAll: () => void;
};

/** Khối chọn thành viên tham gia cuộc họp với đủ 4 trạng thái tải dữ liệu. */
export function MeetingParticipantsField({
  members,
  selectedOtherIds,
  isPending,
  isError,
  isRetrying,
  errorMessage,
  serverError,
  disabled = false,
  onRetry,
  onToggleMember,
  onToggleAll,
}: MeetingParticipantsFieldProps) {
  const otherMembers = members.filter((m) => !m.isCurrentUser);
  const selectedOtherSet = new Set(selectedOtherIds);
  const selectedCount = members.filter(
    (m) => m.isCurrentUser || selectedOtherSet.has(m.id),
  ).length;
  const allSelected =
    otherMembers.length > 0 && selectedOtherIds.length === otherMembers.length;

  return (
    <Card className="flex flex-col gap-4">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-headline-sm text-primary-text">
            Thành viên tham gia
          </h2>
          <p className="mt-0.5 text-label-sm text-secondary-text">
            Chọn các thành viên trong nhóm tham gia bình chọn và dự họp.
          </p>
        </div>
        {!isPending && !isError && otherMembers.length > 0 ? (
          <Button
            variant="secondary"
            disabled={disabled}
            onClick={onToggleAll}
            className="h-9 w-full px-3 text-label-sm sm:w-auto"
          >
            {allSelected ? (
              <Square className="size-4" aria-hidden="true" />
            ) : (
              <CheckSquare className="size-4" aria-hidden="true" />
            )}
            {allSelected
              ? `Bỏ chọn tất cả (${selectedCount}/${members.length})`
              : `Chọn tất cả (${selectedCount}/${members.length})`}
          </Button>
        ) : null}
      </div>

      {isPending ? (
        <div
          aria-busy="true"
          className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3"
        >
          {[0, 1, 2].map((item) => (
            <div
              key={item}
              className="h-16 animate-pulse rounded-lg border border-border bg-surface-container-low"
            />
          ))}
        </div>
      ) : isError ? (
        <div
          role="alert"
          className="flex flex-col items-start justify-between gap-3 rounded-lg border border-error-container bg-surface-container-low p-4 sm:flex-row sm:items-center"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 size-5 shrink-0 text-error" aria-hidden="true" />
            <div className="flex flex-col gap-0.5">
              <p className="text-label-md text-primary-text">
                {errorMessage ?? "Không tải được danh sách thành viên nhóm."}
              </p>
              <p className="text-label-sm text-secondary-text">
                Bạn vẫn mặc định có mặt với vai trò người tổ chức, hoặc thử tải lại để mời thêm thành viên.
              </p>
            </div>
          </div>
          <Button
            variant="secondary"
            disabled={isRetrying}
            onClick={onRetry}
            className="h-9 shrink-0 px-3 text-label-sm"
          >
            <RefreshCw className={`size-4 ${isRetrying ? "animate-spin" : ""}`} aria-hidden="true" />
            {isRetrying ? "Đang thử lại..." : "Thử lại"}
          </Button>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {members.map((member) => (
              <MeetingParticipantCard
                key={member.id}
                member={member}
                isChecked={member.isCurrentUser || selectedOtherSet.has(member.id)}
                disabled={disabled}
                onToggle={onToggleMember}
              />
            ))}
          </div>
          {otherMembers.length === 0 ? (
            <p className="text-label-sm text-secondary-text">
              Nhóm hiện chưa có thành viên nào khác. Bạn (người tổ chức) mặc định có mặt trong danh sách tham gia.
            </p>
          ) : null}
        </div>
      )}

      {serverError ? (
        <p role="alert" className="text-label-sm text-error">
          {serverError}
        </p>
      ) : null}
    </Card>
  );
}

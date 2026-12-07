"use client";

import { getUserInitials } from "@/features/meetings/format";
import type { MeetingMemberOption } from "@/features/meetings/types";

type MeetingParticipantCardProps = {
  member: MeetingMemberOption;
  isChecked: boolean;
  disabled?: boolean;
  onToggle: (memberId: number) => void;
};

/** Thẻ checkbox chọn một thành viên tham gia cuộc họp. */
export function MeetingParticipantCard({
  member,
  isChecked,
  disabled = false,
  onToggle,
}: MeetingParticipantCardProps) {
  const roleLabel = member.role === "LEADER" ? "Trưởng nhóm" : "Thành viên";

  return (
    <label
      className={`flex items-center gap-3 rounded-lg border p-3 transition-colors select-none ${
        isChecked
          ? "border-primary-fixed-dim bg-primary-subtle"
          : "border-border bg-surface hover:bg-surface-container-low"
      } ${member.isCurrentUser || disabled ? "cursor-default" : "cursor-pointer"}`}
    >
      <input
        type="checkbox"
        checked={isChecked}
        disabled={member.isCurrentUser || disabled}
        onChange={() => onToggle(member.id)}
        className="size-4 shrink-0 rounded border-border accent-primary-container"
      />
      <span
        aria-hidden="true"
        className={`flex size-8 shrink-0 items-center justify-center rounded-md text-label-sm ${
          member.isCurrentUser
            ? "bg-primary-container text-on-primary"
            : "bg-secondary text-on-secondary"
        }`}
      >
        {getUserInitials(member.fullName)}
      </span>
      <span className="flex min-w-0 flex-col">
        <span className="truncate text-label-md text-primary-text">
          {member.fullName}
        </span>
        <span className="text-label-sm text-secondary-text">
          {member.isCurrentUser ? `${roleLabel} (Bạn • Mặc định)` : roleLabel}
        </span>
      </span>
    </label>
  );
}

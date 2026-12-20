import { initials } from "@/lib/initials";
import type { GroupMember } from "../types";

type MemberAvatarProps = {
  member: GroupMember;
};

export function MemberAvatar({ member }: MemberAvatarProps) {
  const toneClass =
    member.role === "LEADER"
      ? "bg-primary-container text-on-primary"
      : "border border-border bg-surface-container text-primary-text";

  return (
    <span
      aria-hidden="true"
      className={`flex size-9 shrink-0 items-center justify-center rounded-lg text-label-md font-semibold ${toneClass}`}
    >
      {initials(member.fullName)}
    </span>
  );
}

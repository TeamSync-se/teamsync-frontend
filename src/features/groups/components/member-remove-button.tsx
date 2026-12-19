"use client";

import { UserMinus } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { GroupMember } from "../types";

type MemberRemoveButtonProps = {
  member: GroupMember;
  disabled: boolean;
  onRemove: (member: GroupMember) => void;
};

export function MemberRemoveButton({
  member,
  disabled,
  onRemove,
}: MemberRemoveButtonProps) {
  if (member.role === "LEADER") return null;

  return (
    <Button
      size="sm"
      variant="danger"
      disabled={disabled}
      onClick={() => onRemove(member)}
    >
      <UserMinus className="size-4" aria-hidden="true" />
      Xóa khỏi nhóm
    </Button>
  );
}

"use client";

import { UserPlus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

type GroupMembersHeaderProps = {
  memberCount: number;
  isLeader: boolean;
  onInvite: () => void;
};

export function GroupMembersHeader({
  memberCount,
  isLeader,
  onInvite,
}: GroupMembersHeaderProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-headline-lg">Thành viên nhóm</h1>
        <Badge>{memberCount} thành viên</Badge>
      </div>
      {isLeader && (
        <Button onClick={onInvite}>
          <UserPlus className="size-4" aria-hidden="true" />
          Mời thành viên
        </Button>
      )}
    </div>
  );
}

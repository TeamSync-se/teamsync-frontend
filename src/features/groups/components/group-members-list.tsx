"use client";

import { UserMinus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from "@/components/ui/table";
import { initials } from "@/lib/initials";
import type { GroupMember, GroupRole } from "../types";
import { RoleBadge } from "./role-badge";

type GroupMembersListProps = {
  members: GroupMember[];
  totalCount: number;
  myRole: GroupRole;
  currentUserId?: number;
  removingDisabled: boolean;
  onRemove: (member: GroupMember) => void;
};

function MemberAvatar({ member }: { member: GroupMember }) {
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

function MemberAction({
  member,
  removingDisabled,
  onRemove,
}: {
  member: GroupMember;
  removingDisabled: boolean;
  onRemove: (member: GroupMember) => void;
}) {
  if (member.role === "LEADER") {
    return (
      <span className="text-label-sm italic text-secondary-text">
        Chính bạn (Mặc định)
      </span>
    );
  }

  return (
    <Button
      variant="secondary"
      disabled={removingDisabled}
      onClick={() => onRemove(member)}
      className="h-8 px-3 text-label-sm text-error hover:bg-error-container/40"
    >
      <UserMinus className="size-4" aria-hidden="true" />
      Xóa khỏi nhóm
    </Button>
  );
}

export function GroupMembersList({
  members,
  totalCount,
  myRole,
  currentUserId,
  removingDisabled,
  onRemove,
}: GroupMembersListProps) {
  if (totalCount === 0) {
    return (
      <Card className="py-8 text-center">
        <p className="text-secondary-text">Nhóm chưa có thành viên nào.</p>
      </Card>
    );
  }

  if (members.length === 0) {
    return (
      <Card className="py-8 text-center">
        <p className="text-secondary-text">
          Không tìm thấy thành viên nào phù hợp.
        </p>
      </Card>
    );
  }

  const isLeader = myRole === "LEADER";

  return (
    <>
      <div className="hidden md:block">
        <Table>
          <TableHead>
            <TableRow>
              <TableHeaderCell>Thành viên</TableHeaderCell>
              <TableHeaderCell>Email</TableHeaderCell>
              <TableHeaderCell>Vai trò</TableHeaderCell>
              {isLeader && (
                <TableHeaderCell className="text-right">
                  Thao tác
                </TableHeaderCell>
              )}
            </TableRow>
          </TableHead>
          <TableBody>
            {members.map((member) => {
              const isSelf =
                currentUserId !== undefined && member.userId === currentUserId;
              return (
                <TableRow key={member.userId}>
                  <TableCell className="max-w-xs">
                    <div className="flex items-center gap-3">
                      <MemberAvatar member={member} />
                      <div className="flex min-w-0 flex-wrap items-center gap-2">
                        <span className="break-words text-label-md text-primary-text">
                          {member.fullName}
                        </span>
                        {isSelf && <Badge>Bạn</Badge>}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="max-w-xs break-all text-secondary-text">
                    {member.email}
                  </TableCell>
                  <TableCell>
                    <RoleBadge role={member.role} />
                  </TableCell>
                  {isLeader && (
                    <TableCell className="text-right">
                      <MemberAction
                        member={member}
                        removingDisabled={removingDisabled}
                        onRemove={onRemove}
                      />
                    </TableCell>
                  )}
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      <div className="flex flex-col divide-y divide-border rounded-lg border border-border bg-surface md:hidden">
        {members.map((member) => {
          const isSelf =
            currentUserId !== undefined && member.userId === currentUserId;
          return (
            <div key={member.userId} className="flex flex-col gap-3 p-4">
              <div className="flex items-start gap-3">
                <MemberAvatar member={member} />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="break-words text-label-md text-primary-text">
                      {member.fullName}
                    </p>
                    {isSelf && <Badge>Bạn</Badge>}
                  </div>
                  <p className="mt-0.5 break-all text-body-md text-secondary-text">
                    {member.email}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <RoleBadge role={member.role} />
                {isLeader && (
                  <MemberAction
                    member={member}
                    removingDisabled={removingDisabled}
                    onRemove={onRemove}
                  />
                )}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}

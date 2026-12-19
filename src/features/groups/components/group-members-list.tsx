import { Card } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableHead,
  TableHeaderCell,
  TableRow,
} from "@/components/ui/table";
import type { GroupMember, GroupRole } from "../types";
import { GroupMemberCard } from "./group-member-card";
import { GroupMemberRow } from "./group-member-row";

type GroupMembersListProps = {
  members: GroupMember[];
  totalCount: number;
  myRole: GroupRole;
  currentUserId?: number;
  removingDisabled: boolean;
  onRemove: (member: GroupMember) => void;
};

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
                <GroupMemberRow
                  key={member.userId}
                  member={member}
                  isSelf={isSelf}
                  isLeader={isLeader}
                  removingDisabled={removingDisabled}
                  onRemove={onRemove}
                />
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
            <GroupMemberCard
              key={member.userId}
              member={member}
              isSelf={isSelf}
              isLeader={isLeader}
              removingDisabled={removingDisabled}
              onRemove={onRemove}
            />
          );
        })}
      </div>
    </>
  );
}

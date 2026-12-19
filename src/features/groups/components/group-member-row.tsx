import { Badge } from "@/components/ui/badge";
import { TableCell, TableRow } from "@/components/ui/table";
import type { GroupMember } from "../types";
import { MemberAvatar } from "./member-avatar";
import { MemberRemoveButton } from "./member-remove-button";
import { RoleBadge } from "./role-badge";

type GroupMemberRowProps = {
  member: GroupMember;
  isSelf: boolean;
  isLeader: boolean;
  removingDisabled: boolean;
  onRemove: (member: GroupMember) => void;
};

export function GroupMemberRow({
  member,
  isSelf,
  isLeader,
  removingDisabled,
  onRemove,
}: GroupMemberRowProps) {
  return (
    <TableRow>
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
          <MemberRemoveButton
            member={member}
            disabled={removingDisabled}
            onRemove={onRemove}
          />
        </TableCell>
      )}
    </TableRow>
  );
}

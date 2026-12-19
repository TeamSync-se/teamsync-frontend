import { Badge } from "@/components/ui/badge";
import type { GroupMember } from "../types";
import { MemberAvatar } from "./member-avatar";
import { MemberRemoveButton } from "./member-remove-button";
import { RoleBadge } from "./role-badge";

type GroupMemberCardProps = {
  member: GroupMember;
  isSelf: boolean;
  isLeader: boolean;
  removingDisabled: boolean;
  onRemove: (member: GroupMember) => void;
};

export function GroupMemberCard({
  member,
  isSelf,
  isLeader,
  removingDisabled,
  onRemove,
}: GroupMemberCardProps) {
  return (
    <div className="flex flex-col gap-3 p-4">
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
          <MemberRemoveButton
            member={member}
            disabled={removingDisabled}
            onRemove={onRemove}
          />
        )}
      </div>
    </div>
  );
}

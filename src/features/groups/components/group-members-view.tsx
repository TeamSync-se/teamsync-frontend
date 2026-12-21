"use client";

import { useMemo, useState } from "react";
import { errorMessage } from "@/lib/form-errors";
import { useGroup, useGroupMembers } from "../hooks";
import {
  filterMembers,
  isGroupGoneOnRemove,
  isGroupNotFound,
  removeErrorMessage,
} from "../member-list-utils";
import type { GroupMember } from "../types";
import { GroupLeaderBanner } from "./group-leader-banner";
import { GroupMembersFeedback, type Feedback } from "./group-members-feedback";
import { GroupMembersHeader } from "./group-members-header";
import { GroupMembersList } from "./group-members-list";
import { GroupMembersToolbar } from "./group-members-toolbar";
import { GroupNotFound } from "./group-not-found";
import { InviteMemberModal } from "./invite-member-modal";
import { LoadErrorCard } from "./load-error-card";
import { LoadingBlock } from "./loading-block";
import { RemoveMemberDialog } from "./remove-member-dialog";

type GroupMembersViewProps = {
  groupId: string;
  currentUserId?: number;
};

/** Màn hình 2.7: Danh sách thành viên nhóm và loại bỏ thành viên. */
export function GroupMembersView({
  groupId,
  currentUserId,
}: GroupMembersViewProps) {
  const groupQuery = useGroup(groupId);
  const membersQuery = useGroupMembers(groupId);
  const group = groupQuery.data;
  const members = membersQuery.data;

  const [inviting, setInviting] = useState(false);
  const [removingMember, setRemovingMember] = useState<GroupMember | null>(null);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [groupGone, setGroupGone] = useState(false);

  const filteredMembers = useMemo(
    () => filterMembers(members ?? [], searchQuery),
    [members, searchQuery],
  );

  const loadErrors = [groupQuery.error, membersQuery.error];
  if (groupGone || loadErrors.some(isGroupNotFound)) return <GroupNotFound />;

  if (groupQuery.isPending) {
    return <LoadingBlock label="Đang tải thông tin nhóm" heightClass="h-48" />;
  }

  if (!group) {
    // Thẻ này thay cả trang nên thử lại luôn danh sách đang lỗi, không bắt bấm "Thử lại" lần hai.
    return (
      <LoadErrorCard
        message={errorMessage(groupQuery.error)}
        isRetrying={groupQuery.isFetching || membersQuery.isFetching}
        onRetry={() => {
          void groupQuery.refetch();
          if (membersQuery.isError) void membersQuery.refetch();
        }}
      />
    );
  }

  const isLeader = group.myRole === "LEADER";

  function handleRemoveError(error: unknown) {
    if (isGroupGoneOnRemove(error)) {
      setGroupGone(true);
      return;
    }
    setFeedback({ type: "error", message: removeErrorMessage(error) });
  }

  return (
    <div className="flex flex-col gap-margin">
      <GroupMembersHeader
        memberCount={group.memberCount}
        isLeader={isLeader}
        onInvite={() => {
          setFeedback(null);
          setInviting(true);
        }}
      />

      {isLeader && <GroupLeaderBanner groupName={group.name} />}
      {feedback && <GroupMembersFeedback feedback={feedback} />}

      {membersQuery.isPending || (!members && membersQuery.isFetching) ? (
        <LoadingBlock label="Đang tải danh sách thành viên" heightClass="h-64" />
      ) : !members ? (
        <LoadErrorCard
          message={errorMessage(membersQuery.error)}
          isRetrying={membersQuery.isFetching}
          onRetry={() => void membersQuery.refetch()}
        />
      ) : (
        <div className="flex flex-col gap-4">
          <GroupMembersToolbar
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            visibleCount={filteredMembers.length}
            totalCount={members.length}
          />
          <GroupMembersList
            members={filteredMembers}
            totalCount={members.length}
            myRole={group.myRole}
            currentUserId={currentUserId}
            removingDisabled={removingMember !== null}
            onRemove={(member) => {
              setFeedback(null);
              setRemovingMember(member);
            }}
          />
        </div>
      )}

      <InviteMemberModal
        groupId={groupId}
        groupName={group.name}
        open={inviting}
        onClose={() => setInviting(false)}
        onInvited={(email) =>
          setFeedback({ type: "success", message: `Đã gửi lời mời tới ${email}` })
        }
      />

      <RemoveMemberDialog
        open={removingMember !== null}
        groupId={groupId}
        groupName={group.name}
        member={removingMember}
        onClose={() => setRemovingMember(null)}
        onRemoved={(member) =>
          setFeedback({
            type: "success",
            message: `Đã loại bỏ ${member.fullName} khỏi nhóm`,
          })
        }
        onError={handleRemoveError}
      />
    </div>
  );
}

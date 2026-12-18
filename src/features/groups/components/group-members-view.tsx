"use client";

import { Info, Search, UserPlus } from "lucide-react";
import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ApiError } from "@/lib/api-client";
import { errorMessage } from "@/lib/form-errors";
import { useGroup, useGroupMembers } from "../hooks";
import type { GroupMember } from "../types";
import { GroupMembersList } from "./group-members-list";
import { GroupNotFound } from "./group-not-found";
import { InviteMemberModal } from "./invite-member-modal";
import { RemoveMemberDialog } from "./remove-member-dialog";

type Feedback = {
  type: "success" | "error";
  message: string;
};

type GroupMembersViewProps = {
  groupId: string;
  currentUserId?: number;
};

/** Màn hình 2.7: Danh sách thành viên nhóm và loại bỏ thành viên. */
export function GroupMembersView({
  groupId,
  currentUserId,
}: GroupMembersViewProps) {
  const {
    data: group,
    error: groupError,
    isPending: isGroupPending,
    refetch: refetchGroup,
    isFetching: isGroupFetching,
  } = useGroup(groupId);
  const {
    data: members,
    error: membersError,
    isPending: isMembersPending,
    refetch: refetchMembers,
    isFetching: isMembersFetching,
  } = useGroupMembers(groupId);

  const [inviting, setInviting] = useState(false);
  const [removingMember, setRemovingMember] = useState<GroupMember | null>(null);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [groupGone, setGroupGone] = useState(false);

  const filteredMembers = useMemo(() => {
    if (!members) return [];
    const keyword = searchQuery.trim().toLocaleLowerCase("vi");
    if (!keyword) return members;
    return members.filter(
      (member) =>
        member.fullName.toLocaleLowerCase("vi").includes(keyword) ||
        member.email.toLocaleLowerCase("vi").includes(keyword),
    );
  }, [members, searchQuery]);

  if (groupGone || isGroupNotFound(groupError) || isGroupNotFound(membersError)) {
    return <GroupNotFound />;
  }

  if (isGroupPending) {
    return (
      <div
        role="status"
        aria-label="Đang tải thông tin nhóm"
        className="h-48 animate-pulse rounded-lg border border-border bg-surface-container-low"
      />
    );
  }

  if (!group) {
    return (
      <Card className="flex flex-col items-center gap-3 text-center">
        <p role="alert" className="text-error">
          {errorMessage(groupError)}
        </p>
        <Button
          variant="secondary"
          onClick={() => refetchGroup()}
          disabled={isGroupFetching}
        >
          Thử lại
        </Button>
      </Card>
    );
  }

  const isLeader = group.myRole === "LEADER";

  return (
    <div className="flex flex-col gap-margin">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-headline-lg">Thành viên nhóm</h1>
          <Badge>{group.memberCount} thành viên</Badge>
        </div>
        {isLeader && (
          <Button
            onClick={() => {
              setFeedback(null);
              setInviting(true);
            }}
          >
            <UserPlus className="size-4" aria-hidden="true" />
            Mời thành viên
          </Button>
        )}
      </div>

      {isLeader && (
        <div className="flex items-start gap-3 rounded-lg border border-primary-fixed-dim bg-primary-subtle p-4 text-body-md text-primary-text">
          <Info
            className="mt-0.5 size-4 shrink-0 text-primary-container"
            aria-hidden="true"
          />
          <p className="min-w-0 break-words">
            Bạn đang thao tác với quyền{" "}
            <strong className="text-primary">Trưởng nhóm</strong> của nhóm{" "}
            <strong className="text-primary">&ldquo;{group.name}&rdquo;</strong>.
            Bạn có thể mời thành viên mới hoặc loại bỏ thành viên khỏi nhóm.
          </p>
        </div>
      )}

      {feedback && (
        <p
          role={feedback.type === "error" ? "alert" : "status"}
          className={
            feedback.type === "error"
              ? "rounded-md border border-error-container bg-error-container p-3 text-on-error-container"
              : "rounded-md border border-primary-fixed-dim bg-primary-subtle p-3 text-primary-container"
          }
        >
          {feedback.message}
        </p>
      )}

      {isMembersPending ? (
        <div
          role="status"
          aria-label="Đang tải danh sách thành viên"
          className="h-64 animate-pulse rounded-lg border border-border bg-surface-container-low"
        />
      ) : !members ? (
        <Card className="flex flex-col items-center gap-3 text-center">
          <p role="alert" className="text-error">
            {errorMessage(membersError)}
          </p>
          <Button
            variant="secondary"
            onClick={() => refetchMembers()}
            disabled={isMembersFetching}
          >
            Thử lại
          </Button>
        </Card>
      ) : (
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-sm">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-secondary-text"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Tìm theo tên hoặc email..."
                aria-label="Tìm theo tên hoặc email"
                className="h-10 w-full rounded-md border border-border bg-surface pr-3 pl-9 text-body-md text-primary-text placeholder:text-secondary-text focus-visible:border-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container/20"
              />
            </div>
            <p className="text-body-md text-secondary-text">
              Hiển thị {filteredMembers.length} trên {members.length} thành viên
            </p>
          </div>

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
          setFeedback({
            type: "success",
            message: `Đã gửi lời mời tới ${email}`,
          })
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
        onError={(error) => {
          if (
            error instanceof ApiError &&
            error.status === 404 &&
            error.message !== "Không tìm thấy thành viên"
          ) {
            setGroupGone(true);
            return;
          }
          setFeedback({
            type: "error",
            message: removeErrorMessage(error),
          });
        }}
      />
    </div>
  );
}

function isGroupNotFound(error: Error | null) {
  return (
    error instanceof ApiError && (error.status === 404 || error.status === 400)
  );
}

function removeErrorMessage(error: unknown): string {
  if (error instanceof ApiError && error.status === 400) {
    return "Không thể thực hiện yêu cầu. Vui lòng thử lại.";
  }
  return errorMessage(error);
}

"use client";

import { UserPlus } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ApiError } from "@/lib/api-client";
import { errorMessage } from "@/lib/form-errors";
import { useGroup } from "../hooks";
import { GroupNotFound } from "./group-not-found";
import { InviteMemberModal } from "./invite-member-modal";

/** Trang thành viên nhóm tạm thời cho FE #8 (danh sách thành viên thuộc FE #9). */
export function GroupMembersView({ groupId }: { groupId: string }) {
  const { data: group, error, isPending, refetch, isFetching } = useGroup(groupId);
  const [inviting, setInviting] = useState(false);
  const [invitedEmail, setInvitedEmail] = useState<string | null>(null);

  if (isPending) {
    return (
      <div
        role="status"
        aria-label="Đang tải thông tin nhóm"
        className="h-48 animate-pulse rounded-lg border border-border bg-surface-container-low"
      />
    );
  }

  if (isGroupNotFound(error)) {
    return <GroupNotFound />;
  }

  if (!group) {
    return (
      <Card className="flex flex-col items-center gap-3 text-center">
        <p role="alert" className="text-error">
          {errorMessage(error)}
        </p>
        <Button variant="secondary" onClick={() => refetch()} disabled={isFetching}>
          Thử lại
        </Button>
      </Card>
    );
  }

  return (
    <div className="flex flex-col gap-margin">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-headline-lg">Thành viên nhóm</h1>
        {group.myRole === "LEADER" && (
          <Button
            onClick={() => {
              setInvitedEmail(null);
              setInviting(true);
            }}
          >
            <UserPlus className="size-4" aria-hidden="true" />
            Mời thành viên
          </Button>
        )}
      </div>

      {invitedEmail && (
        <p
          role="status"
          className="rounded-md border border-primary-fixed-dim bg-primary-subtle p-3 text-primary-container"
        >
          Đã gửi lời mời tới {invitedEmail}
        </p>
      )}

      <Card>
        <p className="text-secondary-text">
          Danh sách thành viên chưa làm.
        </p>
      </Card>

      <InviteMemberModal
        groupId={groupId}
        groupName={group.name}
        open={inviting}
        onClose={() => setInviting(false)}
        onInvited={(email) => setInvitedEmail(email)}
      />
    </div>
  );
}

function isGroupNotFound(error: Error | null) {
  return error instanceof ApiError && (error.status === 404 || error.status === 400);
}

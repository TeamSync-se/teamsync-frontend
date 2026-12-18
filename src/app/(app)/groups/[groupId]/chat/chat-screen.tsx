"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useCurrentUser } from "@/features/auth/hooks";
import { ChatView } from "@/features/chat/components/chat-view";
import { GroupNotFound } from "@/features/groups/components/group-not-found";
import { groupKey, useGroup } from "@/features/groups/hooks";
import { ApiError } from "@/lib/api-client";
import { errorMessage } from "@/lib/form-errors";

export function ChatScreen({ groupId }: { groupId: string }) {
  const queryClient = useQueryClient();
  const {
    data: group,
    error: groupError,
    isPending: isGroupPending,
    refetch: refetchGroup,
  } = useGroup(groupId);
  const {
    data: currentUser,
    error: userError,
    isPending: isUserPending,
    refetch: refetchUser,
  } = useCurrentUser();

  const handleGroupGone = useCallback(() => {
    void queryClient.resetQueries({ queryKey: groupKey(groupId), exact: true });
  }, [queryClient, groupId]);

  if (isGroupPending || isUserPending) {
    return (
      <div
        role="status"
        aria-label="Đang tải màn hình nhắn tin"
        className="h-full min-h-[400px] animate-pulse rounded-lg border border-border bg-surface-container-low"
      />
    );
  }

  if (
    groupError instanceof ApiError &&
    (groupError.status === 404 || groupError.status === 400)
  ) {
    return <GroupNotFound />;
  }

  if (!group || !currentUser) {
    return (
      <Card className="flex flex-col items-center gap-3 text-center">
        <p role="alert" className="text-error">
          {errorMessage(groupError ?? userError)}
        </p>
        <Button
          variant="secondary"
          onClick={() => {
            if (!group) void refetchGroup();
            if (!currentUser) void refetchUser();
          }}
        >
          Thử lại
        </Button>
      </Card>
    );
  }

  return (
    <ChatView
      groupId={String(group.id)}
      groupName={group.name}
      currentUserId={currentUser.id}
      onGroupGone={handleGroupGone}
    />
  );
}

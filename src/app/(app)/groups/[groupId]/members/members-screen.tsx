"use client";

import { useCurrentUser } from "@/features/auth/hooks";
import { GroupMembersView } from "@/features/groups/components/group-members-view";

export function MembersScreen({ groupId }: { groupId: string }) {
  const { data: currentUser } = useCurrentUser();
  return (
    <GroupMembersView groupId={groupId} currentUserId={currentUser?.id} />
  );
}

"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useCallback } from "react";
import { useCurrentUser } from "@/features/auth/hooks";
import { ThreadPanel } from "@/features/chat/components/thread-panel";
import { groupKey } from "@/features/groups/hooks";
import { ResourceDetailView } from "@/features/resources/components/resource-detail-view";
import { parsePositiveIntId } from "@/features/resources/format";
import { resourceKeys } from "@/features/resources/hooks";
import { ResourcesGroupNotFound } from "../resources-group-not-found";

export function ResourceDetailScreen({
  groupId,
  resourceId,
}: {
  groupId: string;
  resourceId: string;
}) {
  const queryClient = useQueryClient();
  const { data: currentUser } = useCurrentUser();
  const parsedGroupId = parsePositiveIntId(groupId);
  const parsedResourceId = parsePositiveIntId(resourceId);

  const handleNotFound = useCallback(() => {
    void queryClient.resetQueries({ queryKey: groupKey(groupId), exact: true });
    if (parsedGroupId !== null && parsedResourceId !== null) {
      void queryClient.invalidateQueries({
        queryKey: resourceKeys.detail(parsedGroupId, parsedResourceId),
      });
    }
  }, [queryClient, groupId, parsedGroupId, parsedResourceId]);

  const discussion =
    parsedGroupId !== null && parsedResourceId !== null ? (
      <ThreadPanel
        groupId={String(parsedGroupId)}
        targetType="RESOURCE"
        targetId={parsedResourceId}
        currentUserId={currentUser?.id ?? 0}
        onNotFound={handleNotFound}
      />
    ) : undefined;

  return (
    <ResourceDetailView
      rawGroupId={groupId}
      rawResourceId={resourceId}
      groupNotFound={<ResourcesGroupNotFound groupId={groupId} />}
      discussion={discussion}
    />
  );
}

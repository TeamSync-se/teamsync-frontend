"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { GroupNotFound } from "@/features/groups/components/group-not-found";
import { groupKey } from "@/features/groups/hooks";

/**
 * Màn tài nguyên báo nhóm không còn (hoặc `groupId` sai định dạng): hiện `GroupNotFound` và
 * tải lại thông tin nhóm để thanh điều hướng nhóm cập nhật. Ghép ở tầng route vì cần cả
 * `features/groups` lẫn `features/resources`.
 */
export function ResourcesGroupNotFound({ groupId }: { groupId: string }) {
  const queryClient = useQueryClient();
  useEffect(() => {
    void queryClient.invalidateQueries({ queryKey: groupKey(groupId), exact: true });
  }, [groupId, queryClient]);
  return <GroupNotFound />;
}

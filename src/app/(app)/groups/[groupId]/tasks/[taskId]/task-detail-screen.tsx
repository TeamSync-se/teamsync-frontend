"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useCallback } from "react";
import { useCurrentUser } from "@/features/auth/hooks";
import { ThreadPanel } from "@/features/chat/components/thread-panel";
import { groupKey } from "@/features/groups/hooks";
import { TaskDetailView } from "@/features/tasks/components/task-detail-view";
import { parsePositiveIntId } from "@/features/tasks/format";
import { taskKeys, useTaskDetail } from "@/features/tasks/hooks";

export function TaskDetailScreen({
  groupId,
  taskId,
}: {
  groupId: string;
  taskId: string;
}) {
  const queryClient = useQueryClient();
  const { data: currentUser } = useCurrentUser();
  const parsedGroupId = parsePositiveIntId(groupId);
  const parsedTaskId = parsePositiveIntId(taskId);
  // Cùng query key với màn chi tiết nên dùng chung một lần gọi API; lấy tên cho dòng chủ đề tóm tắt.
  const { data: task } = useTaskDetail(parsedGroupId, parsedTaskId);

  const handleNotFound = useCallback(() => {
    void queryClient.resetQueries({ queryKey: groupKey(groupId), exact: true });
    if (parsedGroupId !== null && parsedTaskId !== null) {
      void queryClient.invalidateQueries({
        queryKey: taskKeys.detail(parsedGroupId, parsedTaskId),
      });
      void queryClient.invalidateQueries({
        queryKey: taskKeys.groupContext(parsedGroupId),
      });
    }
  }, [queryClient, groupId, parsedGroupId, parsedTaskId]);

  const discussion =
    parsedGroupId !== null && parsedTaskId !== null ? (
      <ThreadPanel
        groupId={String(parsedGroupId)}
        targetType="TASK"
        targetId={parsedTaskId}
        summaryTitle={task?.title ?? "Nhiệm vụ"}
        currentUserId={currentUser?.id ?? 0}
        onNotFound={handleNotFound}
      />
    ) : undefined;

  return (
    <TaskDetailView
      rawGroupId={groupId}
      rawTaskId={taskId}
      discussion={discussion}
    />
  );
}

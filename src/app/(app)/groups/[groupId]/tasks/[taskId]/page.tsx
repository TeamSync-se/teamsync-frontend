import type { Metadata } from "next";
import { TaskDetailView } from "@/features/tasks/components/task-detail-view";

export const metadata: Metadata = {
  title: "Chi tiết nhiệm vụ",
};

export default async function GroupTaskDetailPage({
  params,
}: PageProps<"/groups/[groupId]/tasks/[taskId]">) {
  const { groupId, taskId } = await params;
  return <TaskDetailView rawGroupId={groupId} rawTaskId={taskId} />;
}

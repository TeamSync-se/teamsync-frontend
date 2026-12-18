import type { Metadata } from "next";
import { TaskDetailScreen } from "./task-detail-screen";

export const metadata: Metadata = {
  title: "Chi tiết nhiệm vụ",
};

export default async function GroupTaskDetailPage({
  params,
}: PageProps<"/groups/[groupId]/tasks/[taskId]">) {
  const { groupId, taskId } = await params;
  return <TaskDetailScreen groupId={groupId} taskId={taskId} />;
}

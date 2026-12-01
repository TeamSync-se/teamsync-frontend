import type { Metadata } from "next";
import { TasksListView } from "@/features/tasks/components/tasks-list-view";

export const metadata: Metadata = {
  title: "Nhiệm vụ",
};

export default async function GroupTasksPage({
  params,
}: PageProps<"/groups/[groupId]/tasks">) {
  const { groupId } = await params;
  return <TasksListView rawGroupId={groupId} />;
}

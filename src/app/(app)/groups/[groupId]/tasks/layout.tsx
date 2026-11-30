import type { ReactNode } from "react";
import { TasksQueryProvider } from "@/features/tasks/components/tasks-query-provider";

export default function GroupTasksLayout({ children }: { children: ReactNode }) {
  return <TasksQueryProvider>{children}</TasksQueryProvider>;
}

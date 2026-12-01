import { Calendar, ChevronRight } from "lucide-react";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { TaskStatusBadge } from "@/features/tasks/components/task-status-badge";
import { formatDueDate, getAvatarInitials } from "@/features/tasks/format";
import type { TaskSummary } from "@/features/tasks/types";

type TaskCardListProps = {
  groupId: number;
  tasks: TaskSummary[];
};

/** Danh sách thẻ nhiệm vụ cho màn hình điện thoại từ 360px (`< md`). */
export function TaskCardList({ groupId, tasks }: TaskCardListProps) {
  return (
    <ul className="flex flex-col gap-3 md:hidden">
      {tasks.map((task) => (
        <li key={task.id}>
          <Card className="flex flex-col gap-3 p-4">
            <div className="flex items-start justify-between gap-2">
              <h2 className="min-w-0 flex-1 break-words text-headline-sm text-primary-text">
                {task.title}
              </h2>
              <div className="shrink-0">
                <TaskStatusBadge status={task.status} />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-body-md">
              <div className="flex min-w-0 items-center gap-2">
                <span
                  aria-hidden="true"
                  className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary-subtle text-label-sm text-primary"
                >
                  {getAvatarInitials(task.assignee.fullName)}
                </span>
                <span className="truncate text-primary-text">
                  {task.assignee.fullName}
                </span>
              </div>

              <span className="inline-flex items-center gap-1.5 text-label-sm text-secondary-text">
                <Calendar className="size-4 shrink-0" aria-hidden="true" />
                {formatDueDate(task.dueDate)}
              </span>
            </div>

            <div className="flex justify-end border-t border-border pt-3">
              <Link
                href={`/groups/${groupId}/tasks/${task.id}`}
                className="inline-flex h-9 items-center gap-1 rounded-md bg-primary-subtle px-3 text-label-md text-primary-container transition-colors hover:bg-primary-fixed"
              >
                Chi tiết
                <ChevronRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </Card>
        </li>
      ))}
    </ul>
  );
}

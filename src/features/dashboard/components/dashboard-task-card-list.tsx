import { AlertCircle, ArrowRight } from "lucide-react";
import Link from "next/link";
import { DashboardTaskStatusBadge } from "@/features/dashboard/components/dashboard-task-status-badge";
import { formatDeadlineInfo, formatDueDate } from "@/features/dashboard/format";
import type { DashboardTaskItem } from "@/features/dashboard/types";

type DashboardTaskCardListProps = {
  tasks: DashboardTaskItem[];
  todayYmd: string;
};

/** Danh sách thẻ nhiệm vụ được giao cho màn hình điện thoại (`< md`). */
export function DashboardTaskCardList({
  tasks,
  todayYmd,
}: DashboardTaskCardListProps) {
  return (
    <ul className="flex flex-col gap-3 md:hidden">
      {tasks.map((task) => {
        const deadline = formatDeadlineInfo(task.dueDate, todayYmd);
        const isUrgent = deadline.isUrgent && task.status !== "DONE";
        const detailHref = `/groups/${task.groupId}/tasks/${task.id}`;

        return (
          <li key={task.id}>
            <article className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <Link
                    href={detailHref}
                    className="break-words text-label-md font-medium text-primary-text hover:text-primary-container hover:underline"
                  >
                    {task.title}
                  </Link>
                  {task.description ? (
                    <p className="mt-0.5 text-label-sm text-secondary-text">
                      {task.description}
                    </p>
                  ) : null}
                </div>
                <div className="shrink-0">
                  <DashboardTaskStatusBadge status={task.status} />
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-2.5 text-label-sm">
                <span className="text-secondary-text">{task.groupName}</span>
                <span
                  className={`inline-flex items-center gap-1 ${
                    isUrgent ? "font-medium text-error" : "text-secondary-text"
                  }`}
                >
                  {isUrgent ? (
                    <AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
                  ) : null}
                  Hạn: {formatDueDate(task.dueDate)}
                </span>
              </div>
              <Link
                href={detailHref}
                className="inline-flex h-9 items-center justify-center gap-1 rounded-md bg-primary-subtle px-3 text-label-sm text-primary-container transition-colors hover:bg-primary-fixed"
              >
                Chi tiết
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            </article>
          </li>
        );
      })}
    </ul>
  );
}

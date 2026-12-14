import { AlertCircle, ArrowRight } from "lucide-react";
import Link from "next/link";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from "@/components/ui/table";
import { DashboardTaskStatusBadge } from "@/features/dashboard/components/dashboard-task-status-badge";
import { formatDeadlineInfo, formatDueDate } from "@/features/dashboard/format";
import type { DashboardTaskItem } from "@/features/dashboard/types";

type DashboardTaskTableProps = {
  tasks: DashboardTaskItem[];
  todayYmd: string;
};

/** Bảng nhiệm vụ được giao trên màn hình máy tính (`>= md`). */
export function DashboardTaskTable({
  tasks,
  todayYmd,
}: DashboardTaskTableProps) {
  return (
    <div className="hidden md:block">
      <Table>
        <TableHead>
          <TableRow>
            <TableHeaderCell>Tên nhiệm vụ</TableHeaderCell>
            <TableHeaderCell>Nhóm</TableHeaderCell>
            <TableHeaderCell>Hạn chót</TableHeaderCell>
            <TableHeaderCell>Trạng thái</TableHeaderCell>
            <TableHeaderCell className="text-right">Thao tác</TableHeaderCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {tasks.map((task) => {
            const deadline = formatDeadlineInfo(task.dueDate, todayYmd);
            const isUrgent = deadline.isUrgent && task.status !== "DONE";
            const detailHref = `/groups/${task.groupId}/tasks/${task.id}`;

            return (
              <TableRow key={task.id} className="hover:bg-background/60">
                <TableCell className="max-w-sm">
                  <Link
                    href={detailHref}
                    className="line-clamp-2 font-medium text-primary-text hover:text-primary-container hover:underline"
                  >
                    {task.title}
                  </Link>
                  {task.description ? (
                    <p className="mt-0.5 line-clamp-1 text-label-sm text-secondary-text">
                      {task.description}
                    </p>
                  ) : null}
                </TableCell>
                <TableCell className="text-label-sm text-secondary-text">
                  {task.groupName}
                </TableCell>
                <TableCell className="whitespace-nowrap">
                  <span
                    className={`inline-flex items-center gap-1 text-label-md ${
                      isUrgent ? "text-error" : "text-secondary-text"
                    }`}
                  >
                    {isUrgent ? (
                      <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
                    ) : null}
                    {formatDueDate(task.dueDate)}
                  </span>
                </TableCell>
                <TableCell className="whitespace-nowrap">
                  <DashboardTaskStatusBadge status={task.status} />
                </TableCell>
                <TableCell className="text-right whitespace-nowrap">
                  <Link
                    href={detailHref}
                    className="inline-flex h-8 items-center gap-1 rounded-md bg-primary-subtle px-3 text-label-sm text-primary-container transition-colors hover:bg-primary-fixed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container/30"
                  >
                    Chi tiết
                    <ArrowRight className="size-3.5" aria-hidden="true" />
                  </Link>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}

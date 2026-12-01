import { ChevronRight } from "lucide-react";
import Link from "next/link";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from "@/components/ui/table";
import { TaskStatusBadge } from "@/features/tasks/components/task-status-badge";
import { formatDueDate, getAvatarInitials } from "@/features/tasks/format";
import type { TaskSummary } from "@/features/tasks/types";

type TaskTableProps = {
  groupId: number;
  tasks: TaskSummary[];
};

/** Bảng danh sách nhiệm vụ trên màn hình máy tính (`>= md`). */
export function TaskTable({ groupId, tasks }: TaskTableProps) {
  return (
    <div className="hidden md:block">
      <Table>
        <TableHead>
          <TableRow>
            <TableHeaderCell>Tên nhiệm vụ</TableHeaderCell>
            <TableHeaderCell>Người phụ trách</TableHeaderCell>
            <TableHeaderCell>Trạng thái</TableHeaderCell>
            <TableHeaderCell>Hạn chót</TableHeaderCell>
            <TableHeaderCell className="text-right">Thao tác</TableHeaderCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {tasks.map((task) => (
            <TableRow key={task.id} className="hover:bg-background/60">
              <TableCell className="max-w-sm font-medium">
                <span className="line-clamp-2 break-words">{task.title}</span>
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary-subtle text-label-sm text-primary"
                  >
                    {getAvatarInitials(task.assignee.fullName)}
                  </span>
                  <span className="truncate">{task.assignee.fullName}</span>
                </div>
              </TableCell>
              <TableCell className="whitespace-nowrap">
                <TaskStatusBadge status={task.status} />
              </TableCell>
              <TableCell className="whitespace-nowrap text-secondary-text">
                {formatDueDate(task.dueDate)}
              </TableCell>
              <TableCell className="text-right whitespace-nowrap">
                <Link
                  href={`/groups/${groupId}/tasks/${task.id}`}
                  className="inline-flex h-8 items-center gap-1 rounded-md bg-primary-subtle px-3 text-label-sm text-primary-container transition-colors hover:bg-primary-fixed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container/30"
                >
                  Chi tiết
                  <ChevronRight className="size-4" aria-hidden="true" />
                </Link>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

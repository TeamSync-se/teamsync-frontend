import { Check } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { TASK_STATUS_LABELS } from "@/features/tasks/constants";
import type { TaskStatus } from "@/features/tasks/types";

type TaskStatusBadgeProps = {
  status: TaskStatus;
};

/** Huy hiệu hiển thị trạng thái nhiệm vụ kèm nhãn tiếng Việt rõ ràng. */
export function TaskStatusBadge({ status }: TaskStatusBadgeProps) {
  const label = TASK_STATUS_LABELS[status];

  if (status === "TODO") {
    return <Badge tone="neutral">{label}</Badge>;
  }

  if (status === "IN_PROGRESS") {
    return <Badge tone="info">{label}</Badge>;
  }

  return (
    <span className="inline-flex items-center gap-1 rounded-md border border-primary-fixed bg-primary-subtle px-2 py-0.5 text-label-sm text-primary">
      <Check className="size-3.5 shrink-0" aria-hidden="true" />
      {label}
    </span>
  );
}

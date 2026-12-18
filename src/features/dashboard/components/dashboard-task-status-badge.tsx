import { Badge } from "@/components/ui/badge";
import { TASK_STATUS_LABELS } from "@/features/dashboard/format";
import type { DashboardTaskStatus } from "@/features/dashboard/types";

type DashboardTaskStatusBadgeProps = {
  status: DashboardTaskStatus;
};

/** Huy hiệu trạng thái nhiệm vụ dùng chung cho bảng và thẻ trên Dashboard. */
export function DashboardTaskStatusBadge({
  status,
}: DashboardTaskStatusBadgeProps) {
  const label = TASK_STATUS_LABELS[status];

  return (
    <Badge tone={status === "IN_PROGRESS" ? "info" : "neutral"}>
      {label}
    </Badge>
  );
}

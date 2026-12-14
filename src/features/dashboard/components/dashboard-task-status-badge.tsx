import { Check } from "lucide-react";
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

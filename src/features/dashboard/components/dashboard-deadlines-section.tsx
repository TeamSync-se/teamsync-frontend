import { AlarmClock, AlertTriangle, ChevronRight, Clock } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import {
  formatDeadlineInfo,
  TASK_STATUS_LABELS,
} from "@/features/dashboard/format";
import type {
  DashboardSectionList,
  DashboardTaskItem,
} from "@/features/dashboard/types";

const MAX_DEADLINE_ITEMS = 5;

type DashboardDeadlinesSectionProps = {
  deadlines: DashboardSectionList<DashboardTaskItem>;
  todayYmd: string;
};

/** Khối Sắp đến hạn ở cột phải của Dashboard (tối đa 5 mục kèm tổng số). */
export function DashboardDeadlinesSection({
  deadlines,
  todayYmd,
}: DashboardDeadlinesSectionProps) {
  const visibleItems = deadlines.items.slice(0, MAX_DEADLINE_ITEMS);

  return (
    <Card className="flex flex-col gap-4 p-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <AlarmClock className="size-5 shrink-0 text-error" aria-hidden="true" />
          <h2 className="text-headline-sm text-primary-text">Sắp đến hạn</h2>
        </div>
        <Badge tone={deadlines.totalItems > 0 ? "error" : "neutral"}>
          {deadlines.totalItems} mục cần ưu tiên
        </Badge>
      </div>

      {visibleItems.length === 0 ? (
        <p className="rounded-md border border-border bg-background/60 px-3 py-4 text-center text-label-sm text-secondary-text">
          Không có nhiệm vụ nào sắp đến hạn.
        </p>
      ) : (
        <>
          <ul className="flex flex-col gap-2.5">
            {visibleItems.map((item) => {
              const deadline = formatDeadlineInfo(item.dueDate, todayYmd);
              return (
                <li key={item.id}>
                  <Link
                    href={`/groups/${item.groupId}/tasks/${item.id}`}
                    className="group flex flex-col gap-2 rounded-md border border-border bg-background/60 p-3 transition-colors hover:border-primary-fixed-dim hover:bg-primary-subtle/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container/30"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="line-clamp-1 text-label-md font-medium text-primary-text group-hover:text-primary-container">
                        {item.title}
                      </span>
                      <ChevronRight
                        className="size-4 shrink-0 text-secondary-text group-hover:text-primary-container"
                        aria-hidden="true"
                      />
                    </div>
                    <p className="text-label-sm text-secondary-text">
                      {item.groupName}
                    </p>
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                      <Badge tone={deadline.tone}>
                        <span className="inline-flex items-center gap-1 whitespace-nowrap">
                          {deadline.tone === "error" ? (
                            <AlertTriangle className="size-3.5 shrink-0" aria-hidden="true" />
                          ) : (
                            <Clock className="size-3.5 shrink-0" aria-hidden="true" />
                          )}
                          {deadline.label}
                        </span>
                      </Badge>
                      <span className="text-label-sm text-primary-container">
                        {TASK_STATUS_LABELS[item.status]}
                      </span>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
          {deadlines.totalItems > visibleItems.length ? (
            <p className="text-right text-label-sm text-secondary-text">
              Đang hiển thị {visibleItems.length} / {deadlines.totalItems} mục cần ưu tiên
            </p>
          ) : null}
        </>
      )}
    </Card>
  );
}

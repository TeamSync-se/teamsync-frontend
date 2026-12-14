import { ClipboardList } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DashboardTaskCardList } from "@/features/dashboard/components/dashboard-task-card-list";
import { DashboardTaskTable } from "@/features/dashboard/components/dashboard-task-table";
import type { DashboardTaskItem } from "@/features/dashboard/types";

type DashboardTasksSectionProps = {
  tasks: DashboardTaskItem[];
  totalCount: number;
  selectedGroupName: string | null;
  todayYmd: string;
  hasKeyword: boolean;
  onClearKeyword: () => void;
};

/** Khối Nhiệm vụ được giao: header, trạng thái rỗng cục bộ, bảng/thẻ và footer. */
export function DashboardTasksSection({
  tasks,
  totalCount,
  selectedGroupName,
  todayYmd,
  hasKeyword,
  onClearKeyword,
}: DashboardTasksSectionProps) {
  return (
    <section className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-surface px-4 py-3">
        <div className="flex items-center gap-2">
          <ClipboardList className="size-5 shrink-0 text-primary-container" aria-hidden="true" />
          <h2 className="text-headline-sm text-primary-text">Nhiệm vụ được giao</h2>
          <Badge tone="info">{tasks.length} nhiệm vụ</Badge>
        </div>
        <span className="text-label-sm text-secondary-text">
          {selectedGroupName ?? "Đang hiển thị công việc cá nhân"}
        </span>
      </div>

      {tasks.length === 0 ? (
        <Card className="flex flex-col items-center gap-3 py-8 text-center">
          <p className="text-body-md text-secondary-text">
            {hasKeyword
              ? "Không có nhiệm vụ nào khớp từ khóa tìm kiếm."
              : selectedGroupName
                ? `Bạn chưa được giao nhiệm vụ nào trong nhóm "${selectedGroupName}".`
                : "Hiện chưa có nhiệm vụ nào được giao cho bạn."}
          </p>
          {hasKeyword ? (
            <Button variant="secondary" onClick={onClearKeyword}>
              Xóa từ khóa
            </Button>
          ) : selectedGroupName ? (
            <Link
              href="/dashboard"
              className="inline-flex h-10 items-center justify-center rounded-md border border-border bg-surface px-4 text-label-md text-primary-text transition-colors hover:bg-background"
            >
              Xem tất cả nhóm
            </Link>
          ) : null}
        </Card>
      ) : (
        <>
          <DashboardTaskTable tasks={tasks} todayYmd={todayYmd} />
          <DashboardTaskCardList tasks={tasks} todayYmd={todayYmd} />
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-surface px-4 py-2.5 text-label-sm text-secondary-text">
            <span>
              Hiển thị {tasks.length} trong tổng số {totalCount} nhiệm vụ
              {selectedGroupName ? " của nhóm" : ""}
            </span>
            <span className={selectedGroupName ? "font-medium text-primary-container" : ""}>
              {selectedGroupName ? `Bộ lọc: ${selectedGroupName}` : "Phạm vi: Tất cả nhóm"}
            </span>
          </div>
        </>
      )}
    </section>
  );
}

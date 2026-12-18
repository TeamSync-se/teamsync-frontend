import { ClipboardList } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DashboardTaskCardList } from "@/features/dashboard/components/dashboard-task-card-list";
import { DashboardTaskPagination } from "@/features/dashboard/components/dashboard-task-pagination";
import { DashboardTaskTable } from "@/features/dashboard/components/dashboard-task-table";
import type { DashboardTaskItem } from "@/features/dashboard/types";
import type { Page } from "@/lib/api-types";

type DashboardTasksSectionProps = {
  tasksPage: Page<DashboardTaskItem>;
  selectedGroupName: string | null;
  todayYmd: string;
  isFetching: boolean;
  onPageChange: (nextPage: number) => void;
  onResetGroup: () => void;
};

/** Khối Nhiệm vụ được giao: header, trạng thái rỗng/vượt trang, bảng/thẻ và phân trang. */
export function DashboardTasksSection({
  tasksPage,
  selectedGroupName,
  todayYmd,
  isFetching,
  onPageChange,
  onResetGroup,
}: DashboardTasksSectionProps) {
  const isOutOfRange =
    tasksPage.totalPages > 0 && tasksPage.page >= tasksPage.totalPages;
  const lastValidPage = Math.max(0, tasksPage.totalPages - 1);

  return (
    <section className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-surface px-4 py-3">
        <div className="flex items-center gap-2">
          <ClipboardList className="size-5 shrink-0 text-primary-container" aria-hidden="true" />
          <h2 className="text-headline-sm text-primary-text">Nhiệm vụ được giao</h2>
          <Badge tone="info">{tasksPage.totalItems} nhiệm vụ</Badge>
        </div>
        <span className="text-label-sm text-secondary-text">
          {selectedGroupName ?? "Đang hiển thị công việc cá nhân"}
        </span>
      </div>

      {tasksPage.totalItems === 0 ? (
        <Card className="flex flex-col items-center gap-3 py-8 text-center">
          <p className="text-body-md text-secondary-text">
            {selectedGroupName
              ? `Bạn chưa được giao nhiệm vụ nào trong nhóm "${selectedGroupName}".`
              : "Hiện chưa có nhiệm vụ nào được giao cho bạn."}
          </p>
          {selectedGroupName ? (
            <Link
              href="/dashboard"
              onClick={onResetGroup}
              className="inline-flex h-10 items-center justify-center rounded-md border border-border bg-surface px-4 text-label-md text-primary-text transition-colors hover:bg-background"
            >
              Xem tất cả nhóm
            </Link>
          ) : null}
        </Card>
      ) : isOutOfRange ? (
        <Card className="flex flex-col items-center gap-3 py-8 text-center">
          <p className="text-body-md text-secondary-text">
            Trang hiện tại vượt quá tổng số {tasksPage.totalPages} trang nhiệm vụ.
          </p>
          <Button variant="secondary" onClick={() => onPageChange(lastValidPage)}>
            Quay về trang {lastValidPage + 1}
          </Button>
        </Card>
      ) : (
        <>
          <DashboardTaskTable tasks={tasksPage.items} todayYmd={todayYmd} />
          <DashboardTaskCardList tasks={tasksPage.items} todayYmd={todayYmd} />
          <DashboardTaskPagination
            page={tasksPage.page}
            size={tasksPage.size}
            totalItems={tasksPage.totalItems}
            totalPages={tasksPage.totalPages}
            itemCount={tasksPage.items.length}
            isFetching={isFetching}
            selectedGroupName={selectedGroupName}
            onPageChange={onPageChange}
          />
        </>
      )}
    </section>
  );
}

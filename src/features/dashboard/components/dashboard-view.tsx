"use client";

import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { DashboardDeadlinesSection } from "@/features/dashboard/components/dashboard-deadlines-section";
import { DashboardErrorState } from "@/features/dashboard/components/dashboard-error-state";
import { DashboardMeetingsSection } from "@/features/dashboard/components/dashboard-meetings-section";
import { DashboardNoGroupEmpty } from "@/features/dashboard/components/dashboard-no-group-empty";
import { DashboardRefreshErrorBanner } from "@/features/dashboard/components/dashboard-refresh-error-banner";
import { DashboardSkeleton } from "@/features/dashboard/components/dashboard-skeleton";
import { DashboardTasksSection } from "@/features/dashboard/components/dashboard-tasks-section";
import { DashboardToolbar } from "@/features/dashboard/components/dashboard-toolbar";
import {
  getVietnamDateOffset,
  matchesKeyword,
  parseGroupQueryParam,
} from "@/features/dashboard/format";
import { useDashboard } from "@/features/dashboard/hooks";
import { ApiError } from "@/lib/api-client";
import { errorMessage } from "@/lib/form-errors";

type DashboardViewProps = {
  rawGroupId?: string;
};

type DashboardFallbackShellProps = {
  description?: string;
  children: ReactNode;
};

function DashboardFallbackShell({
  description,
  children,
}: DashboardFallbackShellProps) {
  return (
    <div className="flex flex-col gap-margin">
      <div>
        <h1 className="text-headline-lg text-primary-text">Dashboard</h1>
        {description ? (
          <p className="mt-1 text-body-md text-secondary-text">{description}</p>
        ) : null}
      </div>
      {children}
    </div>
  );
}

/** Màn hình 7.1 Dashboard cá nhân và 7.2 Dashboard lọc theo nhóm. */
export function DashboardView({ rawGroupId }: DashboardViewProps) {
  const router = useRouter();
  const parsedGroup = parseGroupQueryParam(rawGroupId);
  const selectedGroupId =
    parsedGroup.kind === "valid" ? parsedGroup.groupId : null;

  const [keyword, setKeyword] = useState("");
  const [todayYmd, setTodayYmd] = useState(() => getVietnamDateOffset(0));

  const { data, isPending, isFetching, isError, error, refetch } = useDashboard(
    selectedGroupId,
    parsedGroup.kind !== "invalid",
  );

  const isUnauthorized =
    error instanceof ApiError &&
    (error.status === 401 || error.code === "UNAUTHORIZED");

  const isGroupAccessError =
    error instanceof ApiError &&
    (error.status === 404 ||
      error.status === 400 ||
      error.code === "NOT_FOUND" ||
      error.code === "BAD_REQUEST");

  if (parsedGroup.kind === "invalid") {
    return (
      <DashboardFallbackShell>
        <DashboardErrorState
          message="Mã nhóm trên đường dẫn không hợp lệ."
          showResetGroupLink
        />
      </DashboardFallbackShell>
    );
  }

  if (isPending || isUnauthorized) {
    return <DashboardSkeleton />;
  }

  if (isError && !data) {
    return (
      <DashboardFallbackShell>
        <DashboardErrorState
          message={errorMessage(error)}
          showResetGroupLink={selectedGroupId !== null && isGroupAccessError}
          isRetrying={isFetching}
          onRetry={() => {
            void refetch();
          }}
        />
      </DashboardFallbackShell>
    );
  }

  if (!data) {
    return <DashboardSkeleton />;
  }

  if (data.groups.length === 0 && selectedGroupId === null) {
    return (
      <DashboardFallbackShell description="Tổng hợp nhiệm vụ được phân công và các buổi họp sắp tới từ các nhóm bạn tham gia.">
        <DashboardNoGroupEmpty />
      </DashboardFallbackShell>
    );
  }

  const selectedGroup =
    selectedGroupId !== null
      ? (data.groups.find((group) => group.id === selectedGroupId) ?? {
          id: selectedGroupId,
          name: `Nhóm #${selectedGroupId}`,
        })
      : null;

  const hasKeyword = keyword.trim() !== "";
  const visibleTasks = data.assignedTasks.filter((task) =>
    matchesKeyword(keyword, task.title, task.description, task.groupName),
  );
  const visibleDeadlines = data.upcomingDeadlines.filter((task) =>
    matchesKeyword(keyword, task.title, task.groupName),
  );
  const visibleMeetings = data.upcomingMeetings.filter((meeting) =>
    matchesKeyword(keyword, meeting.title, meeting.groupName),
  );

  const handleGroupChange = (nextGroupId: number | null) => {
    router.push(
      nextGroupId === null ? "/dashboard" : `/dashboard?group=${nextGroupId}`,
    );
  };

  const handleRefresh = () => {
    setTodayYmd(getVietnamDateOffset(0));
    void refetch();
  };

  return (
    <div className="flex flex-col gap-margin">
      <DashboardToolbar
        groups={data.groups}
        selectedGroup={selectedGroup}
        keyword={keyword}
        isFetching={isFetching}
        onGroupChange={handleGroupChange}
        onKeywordChange={setKeyword}
        onRefresh={handleRefresh}
      />

      {isError ? (
        <DashboardRefreshErrorBanner
          message={errorMessage(error)}
          isFetching={isFetching}
          onRetry={handleRefresh}
        />
      ) : null}

      <div className="grid grid-cols-1 items-start gap-margin lg:grid-cols-12">
        <div className="lg:col-span-8">
          <DashboardTasksSection
            tasks={visibleTasks}
            totalCount={data.assignedTasks.length}
            selectedGroupName={selectedGroup?.name ?? null}
            todayYmd={todayYmd}
            hasKeyword={hasKeyword}
            onClearKeyword={() => setKeyword("")}
          />
        </div>

        <div className="flex flex-col gap-margin lg:col-span-4">
          <DashboardDeadlinesSection
            items={visibleDeadlines}
            todayYmd={todayYmd}
            hasKeyword={hasKeyword}
          />
          <DashboardMeetingsSection
            meetings={visibleMeetings}
            todayYmd={todayYmd}
            hasKeyword={hasKeyword}
          />
        </div>
      </div>
    </div>
  );
}

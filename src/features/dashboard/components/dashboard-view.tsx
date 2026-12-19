"use client";

import { DashboardDeadlinesSection } from "@/features/dashboard/components/dashboard-deadlines-section";
import { DashboardErrorState } from "@/features/dashboard/components/dashboard-error-state";
import { DashboardFallbackShell } from "@/features/dashboard/components/dashboard-fallback-shell";
import { DashboardMeetingsSection } from "@/features/dashboard/components/dashboard-meetings-section";
import { DashboardNoGroupEmpty } from "@/features/dashboard/components/dashboard-no-group-empty";
import { DashboardRefreshErrorBanner } from "@/features/dashboard/components/dashboard-refresh-error-banner";
import { DashboardSkeleton } from "@/features/dashboard/components/dashboard-skeleton";
import { DashboardTasksSection } from "@/features/dashboard/components/dashboard-tasks-section";
import { DashboardToolbar } from "@/features/dashboard/components/dashboard-toolbar";
import { useDashboardState } from "@/features/dashboard/hooks";
import { errorMessage } from "@/lib/form-errors";

type DashboardViewProps = {
  rawGroupId?: string;
};

/** Màn hình 7.1 Dashboard cá nhân và 7.2 Dashboard lọc theo nhóm. */
export function DashboardView({ rawGroupId }: DashboardViewProps) {
  const state = useDashboardState(rawGroupId);

  if (state.parsedGroup.kind === "invalid") {
    return (
      <DashboardFallbackShell>
        <DashboardErrorState
          message="Mã nhóm trên đường dẫn không hợp lệ."
          showResetGroupLink
          onResetGroup={state.handleResetGroup}
        />
      </DashboardFallbackShell>
    );
  }

  const isInitialLoading =
    (state.groupsQuery.isPending && !state.groupsQuery.data) ||
    (state.shouldLoadDashboard &&
      state.dashboardQuery.isPending &&
      !state.dashboardQuery.data);

  if (state.isUnauthorized || isInitialLoading) {
    return <DashboardSkeleton />;
  }

  if (state.groupsQuery.isError && !state.groupsQuery.data) {
    return (
      <DashboardFallbackShell>
        <DashboardErrorState
          message={errorMessage(state.groupsQuery.error)}
          isRetrying={state.groupsQuery.isFetching}
          onRetry={state.handleRefresh}
        />
      </DashboardFallbackShell>
    );
  }

  if (state.selectedGroupId === null && state.groups.length === 0) {
    return (
      <DashboardFallbackShell description="Tổng hợp nhiệm vụ được phân công và các buổi họp sắp tới từ các nhóm bạn tham gia.">
        <DashboardNoGroupEmpty />
      </DashboardFallbackShell>
    );
  }

  if (
    state.dashboardQuery.isError &&
    (state.isNotFoundError || !state.dashboardQuery.data)
  ) {
    return (
      <DashboardFallbackShell>
        <DashboardErrorState
          message={errorMessage(state.dashboardQuery.error)}
          showResetGroupLink={
            state.isNotFoundError ||
            (state.selectedGroupId !== null && state.isGroupAccessError)
          }
          onResetGroup={state.handleResetGroup}
          isRetrying={state.dashboardQuery.isFetching}
          onRetry={state.handleRefresh}
        />
      </DashboardFallbackShell>
    );
  }

  const dashboard = state.dashboardQuery.data;
  if (!dashboard) {
    return <DashboardSkeleton />;
  }

  return (
    <div className="flex flex-col gap-margin">
      <DashboardToolbar
        groups={state.groups}
        selectedGroup={state.selectedGroup}
        isFetching={state.isFetching}
        onGroupChange={state.handleGroupChange}
        onResetGroup={state.handleResetGroup}
        onRefresh={state.handleRefresh}
      />

      {state.refreshError ? (
        <DashboardRefreshErrorBanner
          message={errorMessage(state.refreshError)}
          isFetching={state.isFetching}
          onRetry={state.handleRefresh}
        />
      ) : null}

      <div className="grid grid-cols-1 items-start gap-margin lg:grid-cols-12">
        <div className="lg:col-span-8">
          <DashboardTasksSection
            tasksPage={dashboard.tasks}
            selectedGroupName={state.selectedGroup?.name ?? null}
            todayYmd={state.todayYmd}
            isFetching={state.dashboardQuery.isFetching}
            onPageChange={state.handlePageChange}
            onResetGroup={state.handleResetGroup}
          />
        </div>

        <div className="flex flex-col gap-margin lg:col-span-4">
          <DashboardDeadlinesSection
            deadlines={dashboard.upcomingDeadlines}
            todayYmd={state.todayYmd}
          />
          <DashboardMeetingsSection
            meetings={dashboard.upcomingMeetings}
            todayYmd={state.todayYmd}
          />
        </div>
      </div>
    </div>
  );
}

"use client";

import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  DASHBOARD_TASK_PAGE_SIZE,
  getDashboard,
  getDashboardGroups,
} from "@/features/dashboard/api";
import {
  getVietnamDateOffset,
  parseGroupQueryParam,
} from "@/features/dashboard/format";
import { ApiError } from "@/lib/api-client";

export const dashboardKeys = {
  all: ["dashboard"] as const,
  groups: () => [...dashboardKeys.all, "groups"] as const,
  detail: (groupId: number | null, page: number, size: number) =>
    [...dashboardKeys.all, "detail", groupId ?? "all", page, size] as const,
};

/** Lấy danh sách nhóm đang tham gia từ `GET /api/groups`. */
export function useDashboardGroups(enabled = true) {
  return useQuery({
    queryKey: dashboardKeys.groups(),
    queryFn: ({ signal }) => getDashboardGroups(signal),
    enabled,
  });
}

/** Lấy dữ liệu Dashboard cá nhân theo nhóm đang chọn, trang và kích thước trang. */
export function useDashboard(
  groupId: number | null,
  page: number,
  size = DASHBOARD_TASK_PAGE_SIZE,
  enabled = true,
) {
  return useQuery({
    queryKey: dashboardKeys.detail(groupId, page, size),
    queryFn: ({ signal }) => getDashboard({ groupId, page, size }, signal),
    enabled,
    placeholderData: (previousData, previousQuery) =>
      previousQuery?.queryKey[2] === (groupId ?? "all")
        ? previousData
        : undefined,
  });
}

function isUnauthorizedError(error: unknown): boolean {
  return (
    error instanceof ApiError &&
    (error.status === 401 || error.code === "UNAUTHORIZED")
  );
}

/** Quản lý toàn bộ trạng thái lọc nhóm, phân trang và đồng bộ dữ liệu cho Dashboard. */
export function useDashboardState(rawGroupId?: string) {
  const router = useRouter();
  const parsedGroup = parseGroupQueryParam(rawGroupId);
  const selectedGroupId =
    parsedGroup.kind === "valid" ? parsedGroup.groupId : null;

  const [pageState, setPageState] = useState<{
    groupKey: number | null;
    page: number;
  }>({ groupKey: selectedGroupId, page: 0 });
  const [todayYmd, setTodayYmd] = useState(() => getVietnamDateOffset(0));

  const page = pageState.groupKey === selectedGroupId ? pageState.page : 0;
  const isValidRoute = parsedGroup.kind !== "invalid";

  const groupsQuery = useDashboardGroups(isValidRoute);
  const groups = groupsQuery.data ?? [];
  const shouldLoadDashboard =
    isValidRoute &&
    (selectedGroupId !== null || (groupsQuery.isSuccess && groups.length > 0));

  const dashboardQuery = useDashboard(
    selectedGroupId,
    page,
    DASHBOARD_TASK_PAGE_SIZE,
    shouldLoadDashboard,
  );

  const isUnauthorized =
    isUnauthorizedError(groupsQuery.error) ||
    isUnauthorizedError(dashboardQuery.error);

  const isNotFoundError =
    dashboardQuery.error instanceof ApiError &&
    (dashboardQuery.error.status === 404 ||
      dashboardQuery.error.code === "NOT_FOUND");

  const isGroupAccessError =
    isNotFoundError ||
    (dashboardQuery.error instanceof ApiError &&
      (dashboardQuery.error.code === "BAD_REQUEST" ||
        (dashboardQuery.error.status === 400 &&
          dashboardQuery.error.code !== "VALIDATION_ERROR")));

  const selectedGroup =
    selectedGroupId !== null
      ? (groups.find((group) => group.id === selectedGroupId) ?? {
          id: selectedGroupId,
          name: `Nhóm #${selectedGroupId}`,
        })
      : null;

  const refreshError =
    (dashboardQuery.isError && dashboardQuery.data && !isNotFoundError
      ? dashboardQuery.error
      : null) ??
    (groupsQuery.isError && groupsQuery.data ? groupsQuery.error : null);

  const handleGroupChange = (nextGroupId: number | null) => {
    setPageState({ groupKey: nextGroupId, page: 0 });
    router.push(
      nextGroupId === null ? "/dashboard" : `/dashboard?group=${nextGroupId}`,
    );
  };

  const handleResetGroup = () => {
    setPageState({ groupKey: null, page: 0 });
  };

  const handlePageChange = (nextPage: number) => {
    setPageState({ groupKey: selectedGroupId, page: Math.max(0, nextPage) });
  };

  const handleRefresh = () => {
    setTodayYmd(getVietnamDateOffset(0));
    void groupsQuery.refetch();
    if (shouldLoadDashboard) {
      void dashboardQuery.refetch();
    }
  };

  return {
    parsedGroup,
    selectedGroupId,
    selectedGroup,
    groups,
    todayYmd,
    groupsQuery,
    dashboardQuery,
    shouldLoadDashboard,
    isUnauthorized,
    isNotFoundError,
    isGroupAccessError,
    refreshError,
    isFetching: groupsQuery.isFetching || dashboardQuery.isFetching,
    handleGroupChange,
    handleResetGroup,
    handlePageChange,
    handleRefresh,
  };
}

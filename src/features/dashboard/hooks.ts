"use client";

import { useQuery } from "@tanstack/react-query";
import { getDashboard } from "@/features/dashboard/api";

export const dashboardKeys = {
  all: ["dashboard"] as const,
  detail: (groupId: number | null) =>
    [...dashboardKeys.all, groupId ?? "all"] as const,
};

/** Lấy dữ liệu Dashboard cá nhân theo nhóm đang chọn hoặc chế độ tổng hợp. */
export function useDashboard(groupId: number | null, enabled = true) {
  return useQuery({
    queryKey: dashboardKeys.detail(groupId),
    queryFn: ({ signal }) => getDashboard(groupId, signal),
    enabled,
  });
}

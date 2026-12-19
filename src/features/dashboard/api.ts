import type {
  DashboardData,
  DashboardGroupOption,
  DashboardQuery,
} from "@/features/dashboard/types";
import { apiFetch } from "@/lib/api-client";

export const DASHBOARD_TASK_PAGE_SIZE = 20;

/** Lấy danh sách nhóm người gọi đang tham gia từ `GET /api/groups` (BE #11). */
export function getDashboardGroups(
  signal?: AbortSignal,
): Promise<DashboardGroupOption[]> {
  return apiFetch<DashboardGroupOption[]>("/api/groups", { signal });
}

/**
 * Lấy dữ liệu Dashboard cá nhân (chế độ tổng hợp hoặc lọc theo một nhóm)
 * qua `GET /api/dashboard` (`docs/api/dashboard.md`, BE #32).
 */
export function getDashboard(
  query: DashboardQuery = {},
  signal?: AbortSignal,
): Promise<DashboardData> {
  const groupId = query.groupId ?? null;
  const page = query.page ?? 0;
  const size = query.size ?? DASHBOARD_TASK_PAGE_SIZE;

  return apiFetch<DashboardData>("/api/dashboard", {
    query: {
      ...(groupId !== null ? { groupId } : {}),
      page,
      size,
    },
    signal,
  });
}

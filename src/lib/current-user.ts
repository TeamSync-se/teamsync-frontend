"use client";

import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api-client";

/** Thông tin tài khoản người dùng đang đăng nhập từ `GET /api/users/me`. */
export type CurrentUser = {
  id: number;
  fullName: string;
  email: string;
  createdAt: string;
};

export const CURRENT_USER_QUERY_KEY = ["current-user"] as const;

export function getCurrentUser(signal?: AbortSignal): Promise<CurrentUser> {
  return apiFetch<CurrentUser>("/api/users/me", { signal });
}

/** Đọc thông tin người dùng hiện tại từ cache chung `["current-user"]` (dùng chung với `Header`). */
export function useCurrentUser() {
  return useQuery({
    queryKey: CURRENT_USER_QUERY_KEY,
    queryFn: ({ signal }) => getCurrentUser(signal),
  });
}

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { ApiError } from "@/lib/api-client";
import { getGroupResources, getResource, getResourceDownloadUrl } from "./api";
import type { ResourceListQuery } from "./types";

export const RESOURCE_PAGE_SIZE = 20;
const SEARCH_DELAY_MS = 300;

export const resourceKeys = {
  all: (groupId: number) => ["groups", groupId, "resources"] as const,
  list: (groupId: number, query: ResourceListQuery) =>
    [...resourceKeys.all(groupId), "list", query] as const,
  detail: (groupId: number, resourceId: number) =>
    [...resourceKeys.all(groupId), "detail", resourceId] as const,
};

/** Key thông tin nhóm mà thanh điều hướng nhóm đang đọc (`groupKey` của `features/groups`). */
function groupInfoKey(groupId: number) {
  return ["groups", String(groupId)] as const;
}

export function useGroupResources(groupId: number, query: ResourceListQuery) {
  return useQuery({
    queryKey: resourceKeys.list(groupId, query),
    queryFn: ({ signal }) => getGroupResources(groupId, query, signal),
    // Giữ trang cũ trên màn hình trong lúc tải trang mới hoặc kết quả tìm kiếm mới.
    placeholderData: keepPreviousData,
  });
}

export function useResource(groupId: number, resourceId: number) {
  return useQuery({
    queryKey: resourceKeys.detail(groupId, resourceId),
    queryFn: ({ signal }) => getResource(groupId, resourceId, signal),
  });
}

/** Tải lại thông tin nhóm để thanh điều hướng nhóm cập nhật khi nhóm không còn truy cập được. */
export function useReloadGroupInfo(groupId: number | null) {
  const queryClient = useQueryClient();
  useEffect(() => {
    if (groupId === null) return;
    void queryClient.invalidateQueries({
      queryKey: groupInfoKey(groupId),
      exact: true,
    });
  }, [groupId, queryClient]);
}

/**
 * Xin URL tải xuống rồi mở bằng điều hướng (không dùng `fetch`); R2 trả
 * `Content-Disposition: attachment` nên trình duyệt tự tải tệp về.
 */
export function useDownloadResource(groupId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (resourceId: number) => getResourceDownloadUrl(groupId, resourceId),
    onSuccess: ({ url }) => {
      window.location.assign(url);
    },
    onError: (error) => {
      // Tài nguyên hoặc nhóm không còn: tải lại để danh sách và chi tiết hiện đúng trạng thái.
      if (error instanceof ApiError && error.status === 404) {
        void queryClient.invalidateQueries({ queryKey: resourceKeys.all(groupId) });
      }
    },
  });
}

/** Ô tìm kiếm theo tên tệp: chờ người dùng ngừng gõ rồi mới gọi, và đưa trang về 0. */
export function useResourceSearch() {
  const [searchInput, setSearchInput] = useState("");
  const [appliedQ, setAppliedQ] = useState("");
  const [page, setPage] = useState(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timerRef.current !== null) clearTimeout(timerRef.current);
    },
    [],
  );

  function changeSearch(value: string) {
    setSearchInput(value);
    if (timerRef.current !== null) clearTimeout(timerRef.current);
    timerRef.current = null;
    const trimmed = value.trim();
    if (trimmed === "") {
      setAppliedQ("");
      setPage(0);
      return;
    }
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      setAppliedQ(trimmed);
      setPage(0);
    }, SEARCH_DELAY_MS);
  }

  return { searchInput, appliedQ, page, setPage, changeSearch };
}

import {
  keepPreviousData,
  useIsMutating,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { ApiError } from "@/lib/api-client";
import {
  getGroupResources,
  getResource,
  getResourceDownloadUrl,
  getResourceGroup,
  getResourcePreviewUrl,
  uploadResource,
} from "./api";
import type { ResourceListQuery, UploadResourceInput } from "./types";

export const RESOURCE_PAGE_SIZE = 20;
const SEARCH_DELAY_MS = 300;

export const resourceKeys = {
  all: (groupId: number) => ["groups", groupId, "resources"] as const,
  list: (groupId: number, query: ResourceListQuery) =>
    [...resourceKeys.all(groupId), "list", query] as const,
  detail: (groupId: number, resourceId: number) =>
    [...resourceKeys.all(groupId), "detail", resourceId] as const,
  /** Khóa của mutation xin URL tải xuống, dùng chung cho mọi nút của cùng tài nguyên. */
  download: (groupId: number, resourceId: number) =>
    [...resourceKeys.detail(groupId, resourceId), "download-url"] as const,
  group: (groupId: number) => [...resourceKeys.all(groupId), "group"] as const,
};

/**
 * Khóa riêng cho URL xem trước, KHÔNG nằm dưới `resourceKeys.all` hay `detail`:
 * lỗi 404 và thread thảo luận tải lại các khóa đó, nếu nằm dưới thì khung đang mở
 * sẽ tự tải lại hoặc lặp vô hạn.
 */
export function resourcePreviewKey(groupId: number, resourceId: number) {
  return ["groups", groupId, "resource-preview-url", resourceId] as const;
}

export function useResourcePreviewUrl(groupId: number, resourceId: number) {
  return useQuery({
    queryKey: resourcePreviewKey(groupId, resourceId),
    queryFn: ({ signal }) => getResourcePreviewUrl(groupId, resourceId, signal),
    gcTime: 0,
    staleTime: Infinity,
    retry: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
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

export function useResourceGroup(groupId: number) {
  return useQuery({
    queryKey: resourceKeys.group(groupId),
    queryFn: ({ signal }) => getResourceGroup(groupId, signal),
  });
}

/**
 * Xin URL tải xuống rồi mở bằng điều hướng (không dùng `fetch`); R2 trả
 * `Content-Disposition: attachment` nên trình duyệt tự tải tệp về.
 *
 * Trạng thái "đang xin URL" nằm trong cache theo `groupId + resourceId`, nên mọi nút
 * của cùng tài nguyên (bảng, thẻ, trang chi tiết) cùng khóa.
 */
export function useDownloadResource(groupId: number, resourceId: number) {
  const queryClient = useQueryClient();
  const mutationKey = resourceKeys.download(groupId, resourceId);
  const isDownloading = useIsMutating({ mutationKey, exact: true }) > 0;
  const mutation = useMutation({
    mutationKey,
    mutationFn: () => getResourceDownloadUrl(groupId, resourceId),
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

  return {
    mutate: mutation.mutate,
    /** Dùng để vẽ nút; cập nhật sau một nhịp (TanStack báo thay đổi qua `setTimeout(0)`). */
    isDownloading,
    /**
     * Đọc thẳng cache ngay lúc bấm: `mutate` ghi trạng thái pending tức thì, nên chặn được
     * cả bấm đúp lẫn bấm nút của cùng tài nguyên ở bố cục kia khi `isDownloading` chưa kịp đổi.
     */
    isDownloadInFlight: () => queryClient.isMutating({ mutationKey, exact: true }) > 0,
  };
}

/**
 * Tải một tệp lên nhóm. Thành công thì tải lại danh sách; `404` (nhóm không còn) cũng tải lại
 * để màn danh sách chuyển sang "Không tìm thấy nhóm".
 */
export function useUploadResource(groupId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: UploadResourceInput) => uploadResource(groupId, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: resourceKeys.all(groupId) });
    },
    onError: (error) => {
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

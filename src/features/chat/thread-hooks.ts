import {
  type InfiniteData,
  useInfiniteQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import type { Page } from "@/lib/api-types";
import { getThreadMessages, sendThreadMessage } from "./thread-api";
import type {
  SendThreadMessageInput,
  ThreadMessage,
  ThreadTargetType,
} from "./thread-types";

export function threadMessagesKey(
  groupId: string,
  targetType: ThreadTargetType,
  targetId: number,
) {
  return ["groups", groupId, "thread-messages", targetType, String(targetId)] as const;
}

export function useThreadMessages(
  groupId: string,
  targetType: ThreadTargetType,
  targetId: number,
) {
  return useInfiniteQuery({
    queryKey: threadMessagesKey(groupId, targetType, targetId),
    initialPageParam: 0,
    queryFn: ({ pageParam, signal }) =>
      getThreadMessages(groupId, targetType, targetId, pageParam, signal),
    getNextPageParam: (lastPage) =>
      lastPage.page + 1 < lastPage.totalPages ? lastPage.page + 1 : undefined,
    gcTime: 0,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    retry: false,
  });
}

/**
 * Chèn phản hồi mới vào đầu trang 0 trong cache (backend trả mới nhất trước),
 * bỏ qua nếu `id` đã tồn tại ở bất kỳ trang nào và chỉ tăng `totalItems` khi thêm mới thật.
 */
export function prependThreadMessage(
  old: InfiniteData<Page<ThreadMessage>>,
  created: ThreadMessage,
): InfiniteData<Page<ThreadMessage>> {
  if (old.pages.length === 0) return old;
  const exists = old.pages.some((page) =>
    page.items.some((item) => item.id === created.id),
  );
  if (exists) return old;

  const [firstPage, ...restPages] = old.pages;
  return {
    ...old,
    pages: [
      {
        ...firstPage,
        items: [created, ...firstPage.items],
        totalItems: firstPage.totalItems + 1,
      },
      ...restPages,
    ],
  };
}

/**
 * Gộp trang 0 mới tải sau khi kết nối lại vào trang 0 hiện tại của cache:
 * hợp hai danh sách, bỏ trùng theo `id`, sắp giảm dần theo `id`, giữ `totalItems` mới và các trang cũ.
 */
export function mergeFirstThreadMessagesPage(
  old: InfiniteData<Page<ThreadMessage>>,
  latestPage: Page<ThreadMessage>,
): InfiniteData<Page<ThreadMessage>> {
  if (old.pages.length === 0) return old;
  const [firstPage, ...restPages] = old.pages;
  const byId = new Map<number, ThreadMessage>();

  for (const item of firstPage.items) {
    byId.set(item.id, item);
  }
  for (const item of latestPage.items) {
    byId.set(item.id, item);
  }

  const mergedItems = Array.from(byId.values()).sort((a, b) => b.id - a.id);

  return {
    ...old,
    pages: [{ ...latestPage, items: mergedItems }, ...restPages],
  };
}

export function useSendThreadMessage(
  groupId: string,
  targetType: ThreadTargetType,
  targetId: number,
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (content: string) => {
      const input: SendThreadMessageInput = { targetType, targetId, content };
      return sendThreadMessage(groupId, input);
    },
    onSuccess: async (created) => {
      const queryKey = threadMessagesKey(groupId, targetType, targetId);
      await queryClient.cancelQueries({ queryKey });
      if (!queryClient.getQueryData(queryKey)) {
        void queryClient.invalidateQueries({ queryKey });
        return;
      }
      queryClient.setQueryData<InfiniteData<Page<ThreadMessage>>>(
        queryKey,
        (old) => old && prependThreadMessage(old, created),
      );
    },
  });
}

/**
 * Gộp các trang phản hồi (mỗi trang mới nhất trước, trang 0 mới nhất)
 * thành danh sách cũ ở trên, mới ở dưới và loại trùng theo id.
 */
export function flattenThreadMessages(
  pages: readonly Page<ThreadMessage>[] | undefined,
): ThreadMessage[] {
  if (!pages || pages.length === 0) return [];
  const seen = new Set<number>();
  const result: ThreadMessage[] = [];

  for (let p = pages.length - 1; p >= 0; p -= 1) {
    const items = pages[p].items;
    for (let i = items.length - 1; i >= 0; i -= 1) {
      const msg = items[i];
      if (!seen.has(msg.id)) {
        seen.add(msg.id);
        result.push(msg);
      }
    }
  }

  return result;
}

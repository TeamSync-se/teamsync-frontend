import {
  type InfiniteData,
  useInfiniteQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import type { Page } from "@/lib/api-types";
import { getMessages, requestSummary, searchMessages, sendMessage } from "./api";
import type { Message, SendMessageInput, SummaryRequest } from "./types";

export function chatMessagesKey(groupId: string) {
  return ["groups", groupId, "messages"] as const;
}

/**
 * Không bắt đầu bằng `chatMessagesKey(groupId)` vì realtime hủy hoặc tải lại
 * mọi khóa có tiền tố đó khi nhận tin mới hoặc kết nối lại.
 */
export function messageSearchKey(groupId: string, q: string) {
  return ["groups", groupId, "message-search", q] as const;
}

export function useMessageSearch(groupId: string, q: string) {
  return useInfiniteQuery({
    queryKey: messageSearchKey(groupId, q),
    initialPageParam: 0,
    queryFn: ({ pageParam, signal }) => searchMessages(groupId, q, pageParam, signal),
    getNextPageParam: (lastPage) =>
      lastPage.page + 1 < lastPage.totalPages ? lastPage.page + 1 : undefined,
    enabled: q !== "",
    gcTime: 0,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    retry: false,
  });
}

export function useGroupMessages(groupId: string) {
  return useInfiniteQuery({
    queryKey: chatMessagesKey(groupId),
    initialPageParam: 0,
    queryFn: ({ pageParam, signal }) => getMessages(groupId, pageParam, signal),
    getNextPageParam: (lastPage) =>
      lastPage.page + 1 < lastPage.totalPages ? lastPage.page + 1 : undefined,
    gcTime: 0,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    retry: false,
  });
}

/**
 * Chèn tin mới vào đầu trang 0 trong cache (backend trả mới nhất trước),
 * bỏ qua nếu `id` đã tồn tại ở bất kỳ trang nào để tránh trùng giữa POST và STOMP.
 */
export function prependMessage(
  old: InfiniteData<Page<Message>>,
  created: Message,
): InfiniteData<Page<Message>> {
  if (old.pages.length === 0) return old;
  const exists = old.pages.some((page) =>
    page.items.some((item) => item.id === created.id),
  );
  if (exists) return old;

  const [firstPage, ...restPages] = old.pages;
  return {
    ...old,
    pages: [{ ...firstPage, items: [created, ...firstPage.items] }, ...restPages],
  };
}

/**
 * Gộp trang 0 mới tải sau khi kết nối lại vào trang 0 hiện tại của cache:
 * hợp hai danh sách, bỏ trùng theo `id`, sắp giảm dần theo `id`, giữ nguyên các trang cũ.
 */
export function mergeFirstMessagesPage(
  old: InfiniteData<Page<Message>>,
  latestPage: Page<Message>,
): InfiniteData<Page<Message>> {
  if (old.pages.length === 0) return old;
  const [firstPage, ...restPages] = old.pages;
  const byId = new Map<number, Message>();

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

export function useSendMessage(groupId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: SendMessageInput) => sendMessage(groupId, input),
    onSuccess: async (created) => {
      const queryKey = chatMessagesKey(groupId);
      // Request đang chạy (kể cả đang tải trang cũ) dựng kết quả từ các trang
      // lúc nó bắt đầu, xong sẽ ghi đè mất tin vừa gửi nên phải hủy. Lần tải
      // trang cũ bị hủy thì người dùng cuộn lên hoặc bấm "Xem tin cũ hơn" lại.
      await queryClient.cancelQueries({ queryKey });
      if (!queryClient.getQueryData(queryKey)) {
        // Chưa tải được lịch sử: tải lại từ đầu, không tự dựng trang giả.
        void queryClient.invalidateQueries({ queryKey });
        return;
      }
      queryClient.setQueryData<InfiniteData<Page<Message>>>(
        queryKey,
        (old) => old && prependMessage(old, created),
      );
    },
  });
}

/**
 * Gọi AI tóm tắt trao đổi. Kết quả chỉ nằm trong state của mutation, không vào cache:
 * khung tóm tắt bị gỡ (đóng khung, đổi thread, tải lại trang) là mất.
 */
export function useConversationSummary(groupId: string) {
  return useMutation({
    mutationFn: (input: SummaryRequest) => requestSummary(groupId, input),
  });
}

/**
 * Gộp các trang lịch sử (mỗi trang mới nhất trước, trang 0 mới nhất)
 * thành danh sách cũ ở trên, mới ở dưới và loại trùng theo id.
 */
export function flattenMessages(pages: readonly Page<Message>[] | undefined): Message[] {
  if (!pages || pages.length === 0) return [];
  const seen = new Set<number>();
  const result: Message[] = [];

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

/**
 * Gộp các trang kết quả tìm kiếm (mỗi trang mới nhất trước, trang 0 mới nhất)
 * giữ nguyên thứ tự mới nhất trước và bỏ trùng theo id.
 */
export function flattenSearchResults(
  pages: readonly Page<Message>[] | undefined,
): Message[] {
  if (!pages || pages.length === 0) return [];
  const seen = new Set<number>();
  const result: Message[] = [];

  for (const page of pages) {
    for (const msg of page.items) {
      if (!seen.has(msg.id)) {
        seen.add(msg.id);
        result.push(msg);
      }
    }
  }

  return result;
}

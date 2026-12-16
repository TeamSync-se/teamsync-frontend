import {
  type InfiniteData,
  useInfiniteQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import type { Page } from "@/lib/api-types";
import { getMessages, sendMessage } from "./api";
import type { Message, SendMessageInput } from "./types";

export function chatMessagesKey(groupId: string) {
  return ["groups", groupId, "messages"] as const;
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
 * Chèn tin vừa gửi vào đầu trang 0 trong cache (backend trả mới nhất trước),
 * không refetch toàn bộ để giữ nguyên các trang cũ đã tải.
 */
function prependMessage(
  old: InfiniteData<Page<Message>>,
  created: Message,
): InfiniteData<Page<Message>> {
  const [firstPage, ...restPages] = old.pages;
  return {
    ...old,
    pages: [{ ...firstPage, items: [created, ...firstPage.items] }, ...restPages],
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

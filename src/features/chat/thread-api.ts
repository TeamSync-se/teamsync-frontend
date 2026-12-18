import { apiFetch } from "@/lib/api-client";
import type { Page } from "@/lib/api-types";
import type {
  SendThreadMessageInput,
  ThreadMessage,
  ThreadTargetType,
} from "./thread-types";

export const THREAD_MESSAGE_PAGE_SIZE = 20;

export function getThreadMessages(
  groupId: string,
  targetType: ThreadTargetType,
  targetId: number,
  page: number,
  signal?: AbortSignal,
): Promise<Page<ThreadMessage>> {
  return apiFetch<Page<ThreadMessage>>(`/api/groups/${groupId}/thread-messages`, {
    query: {
      targetType,
      targetId,
      page,
      size: THREAD_MESSAGE_PAGE_SIZE,
    },
    signal,
  });
}

export function sendThreadMessage(
  groupId: string,
  input: SendThreadMessageInput,
): Promise<ThreadMessage> {
  return apiFetch<ThreadMessage>(`/api/groups/${groupId}/thread-messages`, {
    method: "POST",
    body: input,
  });
}

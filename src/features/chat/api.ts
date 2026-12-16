import { apiFetch } from "@/lib/api-client";
import type { Page } from "@/lib/api-types";
import type { Message, SendMessageInput } from "./types";

export const MESSAGE_PAGE_SIZE = 20;

export function getMessages(
  groupId: string,
  page: number,
  signal?: AbortSignal,
): Promise<Page<Message>> {
  return apiFetch<Page<Message>>(`/api/groups/${groupId}/messages`, {
    query: { page, size: MESSAGE_PAGE_SIZE },
    signal,
  });
}

export function sendMessage(
  groupId: string,
  input: SendMessageInput,
): Promise<Message> {
  return apiFetch<Message>(`/api/groups/${groupId}/messages`, {
    method: "POST",
    body: input,
  });
}

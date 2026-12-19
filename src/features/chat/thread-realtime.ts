"use client";

import { useCallback, useMemo } from "react";
import {
  isRecord,
  useGroupStompSync,
  type RealtimeStatus,
} from "@/features/chat/realtime";
import { getThreadMessages } from "./thread-api";
import {
  mergeFirstThreadMessagesPage,
  prependThreadMessage,
  threadMessagesKey,
} from "./thread-hooks";
import type { ThreadMessage, ThreadTargetType } from "./thread-types";

type UseThreadRealtimeOptions = {
  onNotFound: () => void;
};

function isThreadMessage(value: unknown): value is ThreadMessage {
  if (!isRecord(value)) return false;
  if (
    typeof value.id !== "number" ||
    typeof value.groupId !== "number" ||
    (value.targetType !== "RESOURCE" && value.targetType !== "TASK") ||
    typeof value.targetId !== "number" ||
    typeof value.content !== "string" ||
    typeof value.createdAt !== "string"
  ) {
    return false;
  }
  if (!isRecord(value.sender)) return false;
  return (
    typeof value.sender.id === "number" &&
    typeof value.sender.fullName === "string"
  );
}

/**
 * Kết nối STOMP tới `/ws`, đăng ký `/topic/groups/{groupId}/thread-messages`
 * và chỉ nhận phản hồi khớp `groupId`, `targetType`, `targetId`.
 */
export function useThreadRealtime(
  groupId: string,
  targetType: ThreadTargetType,
  targetId: number,
  { onNotFound }: UseThreadRealtimeOptions,
): { status: RealtimeStatus; errorMessage: string | null } {
  const queryKey = useMemo(
    () => threadMessagesKey(groupId, targetType, targetId),
    [groupId, targetType, targetId],
  );

  const parseFrame = useCallback(
    (raw: unknown): ThreadMessage | null => {
      if (!isThreadMessage(raw)) return null;
      if (
        String(raw.groupId) !== groupId ||
        raw.targetType !== targetType ||
        raw.targetId !== targetId
      ) {
        return null;
      }
      return raw;
    },
    [groupId, targetType, targetId],
  );

  const fetchFirstPage = useCallback(
    (signal: AbortSignal) =>
      getThreadMessages(groupId, targetType, targetId, 0, signal),
    [groupId, targetType, targetId],
  );

  return useGroupStompSync({
    destination: `/topic/groups/${groupId}/thread-messages`,
    queryKey,
    parseFrame,
    fetchFirstPage,
    mergeFirstPage: mergeFirstThreadMessagesPage,
    prependItem: prependThreadMessage,
    onNotFound,
  });
}

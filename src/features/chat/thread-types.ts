import type { MessageSender } from "./types";

export type ThreadTargetType = "RESOURCE" | "TASK";

export type ThreadMessage = {
  id: number;
  groupId: number;
  targetType: ThreadTargetType;
  targetId: number;
  content: string;
  sender: MessageSender;
  createdAt: string;
};

export type SendThreadMessageInput = {
  targetType: ThreadTargetType;
  targetId: number;
  content: string;
};

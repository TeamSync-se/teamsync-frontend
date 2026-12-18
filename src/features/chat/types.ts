export type MessageSender = {
  id: number;
  fullName: string;
};

export type Message = {
  id: number;
  groupId: number;
  content: string;
  sender: MessageSender;
  createdAt: string;
};

export type SendMessageInput = {
  content: string;
};

/** Loại đối tượng gắn thread thảo luận (backend #24). */
export type SummaryTargetType = "RESOURCE" | "TASK";

/** Nguồn cần tóm tắt: kênh tin nhắn chung, hoặc thread của một tài nguyên hay nhiệm vụ. */
export type SummarySource =
  | { sourceType: "GROUP_CHAT" }
  | { sourceType: "THREAD"; targetType: SummaryTargetType; targetId: number };

/** Thứ đang được tóm tắt, kèm tên tài nguyên hoặc nhiệm vụ để hiện dòng chủ đề của thread. */
export type SummaryTopic =
  | { sourceType: "GROUP_CHAT" }
  | { sourceType: "THREAD"; targetType: SummaryTargetType; targetId: number; title: string };

/** Body của `POST /api/groups/{groupId}/ai/summaries` (mục 2 của `docs/api/ai.md`). */
export type SummaryRequest = SummarySource & {
  limit: number;
  /** ISO 8601 có múi giờ hoặc offset; không gửi thì không giới hạn đầu này. */
  from?: string;
};

/** Response `200 OK` của API tóm tắt (mục 3 của `docs/api/ai.md`). */
export type ConversationSummary = {
  summary: string;
  disclaimer: string;
  sourceType: SummarySource["sourceType"];
  targetType: SummaryTargetType | null;
  targetId: number | null;
  messageCount: number;
  fromMessageAt: string;
  toMessageAt: string;
  generatedAt: string;
};

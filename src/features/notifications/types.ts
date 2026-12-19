export type NotificationType =
  | "TASK_ASSIGNED" | "TASK_UPDATED" | "TASK_DEADLINE_SOON"
  | "MEETING_INVITED" | "MEETING_CONFIRMED";

/** Đủ chín trường theo notifications.md; vẫn đọc được loại đích mới/chưa hỗ trợ. */
export type AppNotification = {
  id: number;
  groupId: number;
  type: string;
  targetType: string;
  targetId: number;
  content: string;
  isRead: boolean;
  readAt: string | null;
  createdAt: string;
};

export type ReadFilter = "all" | "unread" | "read";
export type NotificationItemError = { message: string; canOpen: boolean };

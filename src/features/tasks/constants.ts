import type { TaskStatus } from "@/features/tasks/types";

/** Nhãn tiếng Việt thống nhất giữa màn hình danh sách (6.1) và chi tiết (6.2). */
export const TASK_STATUS_LABELS: Record<TaskStatus, string> = {
  TODO: "Cần làm",
  IN_PROGRESS: "Đang thực hiện",
  DONE: "Hoàn thành",
};

export const TASK_STATUS_OPTIONS: ReadonlyArray<{
  value: TaskStatus;
  label: string;
}> = [
  { value: "TODO", label: TASK_STATUS_LABELS.TODO },
  { value: "IN_PROGRESS", label: TASK_STATUS_LABELS.IN_PROGRESS },
  { value: "DONE", label: TASK_STATUS_LABELS.DONE },
];

export const DEFAULT_TASK_PAGE_SIZE = 20;
export const MIN_TASK_PAGE_SIZE = 1;
export const MAX_TASK_PAGE_SIZE = 100;

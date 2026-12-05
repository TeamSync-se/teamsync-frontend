/** Trạng thái thực hiện của một nhiệm vụ theo `docs/api/tasks.md`. */
export type TaskStatus = "TODO" | "IN_PROGRESS" | "DONE";

/** Thông tin tóm tắt người phụ trách hoặc người tạo nhiệm vụ. */
export type TaskUserSummary = {
  id: number;
  fullName: string;
};

/** Bản ghi tóm tắt nhiệm vụ trong danh sách `GET /api/groups/{groupId}/tasks` (7 trường). */
export type TaskSummary = {
  id: number;
  title: string;
  status: TaskStatus;
  dueDate: string;
  assignee: TaskUserSummary;
  creator: TaskUserSummary;
  createdAt: string;
};

/** Chi tiết một nhiệm vụ trong `GET /api/groups/{groupId}/tasks/{taskId}` (10 trường). */
export type TaskDetail = {
  id: number;
  groupId: number;
  title: string;
  description: string | null;
  status: TaskStatus;
  dueDate: string;
  assignee: TaskUserSummary;
  creator: TaskUserSummary;
  createdAt: string;
  updatedAt: string;
};

/** Lựa chọn thành viên dùng cho bộ lọc người phụ trách, tách khỏi DTO thô của BE #14. */
export type TaskMemberOption = {
  id: number;
  fullName: string;
};

/** Tham số truy vấn danh sách nhiệm vụ gửi lên API. */
export type TaskListQuery = {
  q?: string;
  status?: TaskStatus;
  assigneeId?: number;
  page?: number;
  size?: number;
};

/** Tham số truy vấn sau khi đã chuẩn hóa khoảng trắng và giới hạn phân trang. */
export type NormalizedTaskListQuery = {
  q?: string;
  status?: TaskStatus;
  assigneeId?: number;
  page: number;
  size: number;
};

export type CreateTaskRequest = {
  title: string;
  description?: string;
  assigneeId: number;
  dueDate: string;
};

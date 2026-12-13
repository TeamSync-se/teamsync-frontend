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

/** Lựa chọn thành viên dùng cho bộ lọc và chọn người phụ trách, tách khỏi DTO thô của BE #14. */
export type TaskMemberOption = {
  id: number;
  fullName: string;
};

export type TaskGroupRole = "LEADER" | "MEMBER";

/** Thông tin nhóm và vai trò người gọi từ `GET /api/groups/{groupId}` (`docs/api/groups.md` mục 4). */
export type TaskGroupContext = {
  id: number;
  name: string;
  myRole: TaskGroupRole;
};

/** Phần tử thành viên nhóm từ `GET /api/groups/{groupId}/members` (`docs/api/groups.md` mục 5, BE #14). */
export type GroupMemberApiItem = {
  userId: number;
  fullName: string;
  email: string;
  role: TaskGroupRole;
  joinedAt: string;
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

/** Payload tạo nhiệm vụ gửi lên `POST /api/groups/{groupId}/tasks` (`docs/api/tasks.md` mục 3, BE #20). */
export type CreateTaskRequest = {
  title: string;
  description?: string;
  assigneeId: number;
  dueDate: string;
};

/** Payload phân công lại người phụ trách gửi lên `PATCH /api/groups/{groupId}/tasks/{taskId}/assignee` (`docs/api/tasks.md` mục 7, BE #21). */
export type ReassignTaskRequest = {
  assigneeId: number;
};

/** Payload cập nhật trạng thái nhiệm vụ gửi lên `PATCH /api/groups/{groupId}/tasks/{taskId}/status` (`docs/api/tasks.md` mục 8, BE #22). */
export type UpdateTaskStatusRequest = {
  status: TaskStatus;
};

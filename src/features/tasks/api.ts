import { apiFetch } from "@/lib/api-client";
import type { Page } from "@/lib/api-types";
import { normalizeTaskListQuery } from "@/features/tasks/format";
import type {
  CreateTaskRequest,
  GroupMemberApiItem,
  ReassignTaskRequest,
  TaskDetail,
  TaskGroupContext,
  TaskListQuery,
  TaskMemberOption,
  TaskSummary,
  UpdateTaskStatusRequest,
} from "@/features/tasks/types";

type ApiCallOptions = {
  signal?: AbortSignal;
};

/**
 * Lấy danh sách nhiệm vụ của nhóm có tìm kiếm, lọc kết hợp và phân trang
 * qua `GET /api/groups/{groupId}/tasks` (`docs/api/tasks.md` mục 4, BE #23).
 */
export function getGroupTasks(
  groupId: number,
  query: TaskListQuery = {},
  options: ApiCallOptions = {},
): Promise<Page<TaskSummary>> {
  const normalized = normalizeTaskListQuery(query);
  const params = new URLSearchParams();
  if (normalized.q) {
    params.set("q", normalized.q);
  }
  if (normalized.status) {
    params.set("status", normalized.status);
  }
  if (normalized.assigneeId !== undefined) {
    params.set("assigneeId", String(normalized.assigneeId));
  }
  params.set("page", String(normalized.page));
  params.set("size", String(normalized.size));

  return apiFetch<Page<TaskSummary>>(
    `/api/groups/${groupId}/tasks?${params.toString()}`,
    { signal: options.signal },
  );
}

/**
 * Lấy chi tiết một nhiệm vụ thuộc nhóm `groupId`
 * qua `GET /api/groups/{groupId}/tasks/{taskId}` (`docs/api/tasks.md` mục 5, BE #23).
 */
export function getTaskDetail(
  groupId: number,
  taskId: number,
  options: ApiCallOptions = {},
): Promise<TaskDetail> {
  return apiFetch<TaskDetail>(`/api/groups/${groupId}/tasks/${taskId}`, {
    signal: options.signal,
  });
}

/**
 * Lấy danh sách thành viên hiện tại của nhóm từ `GET /api/groups/{groupId}/members` (BE #14),
 * ánh xạ `userId` sang `id` để dùng chung cho bộ lọc và biểu mẫu tạo nhiệm vụ.
 */
export async function getTaskAssigneeOptions(
  groupId: number,
  options: ApiCallOptions = {},
): Promise<TaskMemberOption[]> {
  const members = await apiFetch<GroupMemberApiItem[]>(
    `/api/groups/${groupId}/members`,
    { signal: options.signal },
  );
  return members.map((member) => ({
    id: member.userId,
    fullName: member.fullName,
  }));
}

/** Lấy tên nhóm và vai trò `myRole` của người gọi từ `GET /api/groups/{groupId}` (BE #11). */
export function getTaskGroupContext(
  groupId: number,
  options: ApiCallOptions = {},
): Promise<TaskGroupContext> {
  return apiFetch<TaskGroupContext>(`/api/groups/${groupId}`, {
    signal: options.signal,
  });
}

/** Tạo nhiệm vụ mới trong nhóm qua `POST /api/groups/{groupId}/tasks` (BE #20). */
export function createTask(
  groupId: number,
  body: CreateTaskRequest,
): Promise<TaskDetail> {
  return apiFetch<TaskDetail>(`/api/groups/${groupId}/tasks`, {
    method: "POST",
    body,
  });
}

/** Phân công lại người phụ trách nhiệm vụ qua `PATCH /api/groups/{groupId}/tasks/{taskId}/assignee` (BE #21). */
export function reassignTask(
  groupId: number,
  taskId: number,
  body: ReassignTaskRequest,
): Promise<TaskDetail> {
  return apiFetch<TaskDetail>(
    `/api/groups/${groupId}/tasks/${taskId}/assignee`,
    {
      method: "PATCH",
      body,
    },
  );
}

/** Cập nhật trạng thái nhiệm vụ qua `PATCH /api/groups/{groupId}/tasks/{taskId}/status` (BE #22). */
export function updateTaskStatus(
  groupId: number,
  taskId: number,
  body: UpdateTaskStatusRequest,
): Promise<TaskDetail> {
  return apiFetch<TaskDetail>(`/api/groups/${groupId}/tasks/${taskId}/status`, {
    method: "PATCH",
    body: { status: body.status },
  });
}

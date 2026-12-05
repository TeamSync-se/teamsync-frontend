import { ApiError } from "@/lib/api-client";
import type { Page } from "@/lib/api-types";
import { normalizeTaskListQuery } from "@/features/tasks/format";
import { MOCK_GROUP_TASK_STORES, mockCurrentTaskUser } from "@/features/tasks/mock-data";
import type {
  CreateTaskRequest,
  TaskDetail,
  TaskListQuery,
  TaskMemberOption,
  TaskSummary,
} from "@/features/tasks/types";

type ApiCallOptions = {
  signal?: AbortSignal;
};

/** TODO(#20): giả lập một lỗi tải thành viên khi thử kịch bản lỗi kép ở `/groups/4/tasks`. */
let mockGroup4MembersFailure: "idle" | "pending" | "consumed" = "idle";

function waitWithSignal(ms: number, signal?: AbortSignal): Promise<void> {
  if (signal?.aborted) {
    return Promise.reject(new DOMException("Aborted", "AbortError"));
  }

  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      signal?.removeEventListener("abort", handleAbort);
      resolve();
    }, ms);

    function handleAbort() {
      clearTimeout(timer);
      reject(new DOMException("Aborted", "AbortError"));
    }

    signal?.addEventListener("abort", handleAbort, { once: true });
  });
}

function getMockStoreOrThrow(groupId: number) {
  if (groupId === 500) {
    throw new ApiError(
      500,
      "Máy chủ đang gặp sự cố. Vui lòng thử lại sau.",
      "INTERNAL_ERROR",
    );
  }

  const store = MOCK_GROUP_TASK_STORES.get(groupId);
  if (!store) {
    throw new ApiError(
      404,
      "Không tìm thấy nhóm hoặc bạn không thuộc nhóm này.",
      "NOT_FOUND",
    );
  }
  return store;
}

function toTaskSummary(detail: TaskDetail): TaskSummary {
  return {
    id: detail.id,
    title: detail.title,
    status: detail.status,
    dueDate: detail.dueDate,
    assignee: { ...detail.assignee },
    creator: { ...detail.creator },
    createdAt: detail.createdAt,
  };
}

/**
 * Lấy danh sách nhiệm vụ của nhóm có tìm kiếm, lọc kết hợp và phân trang.
 * Khớp mục 4 của `docs/api/tasks.md` (`dueDate` tăng dần, rồi `id` tăng dần).
 */
export async function getGroupTasks(
  groupId: number,
  query: TaskListQuery = {},
  options: ApiCallOptions = {},
): Promise<Page<TaskSummary>> {
  // TODO(#20): nối API thật GET /api/groups/{groupId}/tasks (BE #23) qua apiFetch
  const normalized = normalizeTaskListQuery(query);
  const hasFilter = Boolean(
    normalized.q ||
      normalized.status ||
      normalized.assigneeId !== undefined,
  );
  await waitWithSignal(180, options.signal);

  const store = getMockStoreOrThrow(groupId);
  if (store.failOnFilteredTasks && hasFilter) {
    if (normalized.assigneeId !== undefined && mockGroup4MembersFailure === "idle") {
      mockGroup4MembersFailure = "pending";
    }
    throw new ApiError(
      500,
      "Không thể tải danh sách nhiệm vụ theo bộ lọc. Vui lòng thử lại.",
      "INTERNAL_ERROR",
    );
  }
  const keyword = normalized.q?.toLocaleLowerCase("vi");

  const matched = store.tasks
    .filter((task) => {
      if (keyword && !task.title.toLocaleLowerCase("vi").includes(keyword)) {
        return false;
      }
      if (normalized.status && task.status !== normalized.status) {
        return false;
      }
      if (
        normalized.assigneeId !== undefined &&
        task.assignee.id !== normalized.assigneeId
      ) {
        return false;
      }
      return true;
    })
    .sort((a, b) => {
      const dueDiff = a.dueDate.localeCompare(b.dueDate);
      return dueDiff !== 0 ? dueDiff : a.id - b.id;
    });

  const start = normalized.page * normalized.size;
  const items = matched.slice(start, start + normalized.size).map(toTaskSummary);
  const totalItems = matched.length;
  const totalPages = totalItems === 0 ? 0 : Math.ceil(totalItems / normalized.size);

  return {
    items,
    page: normalized.page,
    size: normalized.size,
    totalItems,
    totalPages,
  };
}

/**
 * Lấy chi tiết một nhiệm vụ thuộc nhóm `groupId`. Khớp mục 5 của `docs/api/tasks.md`.
 */
export async function getTaskDetail(
  groupId: number,
  taskId: number,
  options: ApiCallOptions = {},
): Promise<TaskDetail> {
  // TODO(#20): nối API thật GET /api/groups/{groupId}/tasks/{taskId} (BE #23) qua apiFetch
  await waitWithSignal(180, options.signal);

  if (taskId === 500) {
    throw new ApiError(
      500,
      "Máy chủ đang gặp sự cố. Vui lòng thử lại sau.",
      "INTERNAL_ERROR",
    );
  }

  const store = getMockStoreOrThrow(groupId);
  const found = store.tasks.find((item) => item.id === taskId);
  if (!found) {
    throw new ApiError(
      404,
      "Không tìm thấy nhiệm vụ hoặc bạn không thuộc nhóm này.",
      "NOT_FOUND",
    );
  }

  return {
    ...found,
    assignee: { ...found.assignee },
    creator: { ...found.creator },
  };
}

/**
 * Lấy danh sách thành viên hiện tại của nhóm để dùng trong bộ lọc người phụ trách.
 */
export async function getTaskAssigneeOptions(
  groupId: number,
  options: ApiCallOptions = {},
): Promise<TaskMemberOption[]> {
  // TODO(#20): nối API thật danh sách thành viên nhóm (BE #14) qua apiFetch và map về TaskMemberOption
  await waitWithSignal(160, options.signal);

  const store = getMockStoreOrThrow(groupId);
  const shouldFailOnce =
    store.failOnFilteredTasks && mockGroup4MembersFailure === "pending";
  if (shouldFailOnce) {
    mockGroup4MembersFailure = "consumed";
  }
  if (store.memberLoadFails || shouldFailOnce) {
    throw new ApiError(
      500,
      "Không tải được danh sách thành viên. Vui lòng thử lại.",
      "INTERNAL_ERROR",
    );
  }

  return store.members.map((member) => ({ ...member }));
}

export function getTaskGroupContext(groupId: number) {
  const group = MOCK_GROUP_TASK_STORES.get(groupId);
  return group && { name: group.name, myRole: group.myRole };
}

// Các ID mẫu hiện có tới 402; 500 dành cho ca lỗi của màn chi tiết.
let nextMockTaskId = 501;

export async function createTask(groupId: number, body: CreateTaskRequest): Promise<TaskDetail> {
  // TODO(#17): nối API thật POST /api/groups/{groupId}/tasks qua apiFetch khi có phiên và ID thật.
  await waitWithSignal(180);
  const group = getMockStoreOrThrow(groupId);
  if (group.myRole !== "LEADER") {
    throw new ApiError(403, "Bạn không còn quyền tạo nhiệm vụ.", "FORBIDDEN");
  }
  const assignee = group.members.find((member) => member.id === body.assigneeId);
  if (!assignee) {
    throw new ApiError(400, "Người phụ trách không hợp lệ.", "VALIDATION_ERROR", [
      { field: "assigneeId", message: "Người được chọn không còn trong nhóm." },
    ]);
  }
  const now = new Date().toISOString();
  const task: TaskDetail = {
    id: nextMockTaskId++,
    groupId,
    title: body.title,
    description: body.description ?? null,
    status: "TODO",
    dueDate: body.dueDate,
    assignee,
    creator: mockCurrentTaskUser,
    createdAt: now,
    updatedAt: now,
  };
  group.tasks.push(task);
  return task;
}

export async function reassignTask(
  groupId: number,
  taskId: number,
  body: { assigneeId: number },
): Promise<TaskDetail> {
  // TODO(#18): nối API thật PATCH /api/groups/{groupId}/tasks/{taskId}/assignee qua apiFetch.
  await waitWithSignal(180);
  const group = getMockStoreOrThrow(groupId);
  const index = group.tasks.findIndex((item) => item.id === taskId);
  const task = group.tasks[index];
  if (!task) throw new ApiError(404, "Không tìm thấy nhiệm vụ trong nhóm.", "NOT_FOUND");
  if (group.myRole !== "LEADER") {
    throw new ApiError(403, "Bạn không còn quyền phân công nhiệm vụ.", "FORBIDDEN");
  }
  const assignee = group.members.find((member) => member.id === body.assigneeId);
  if (!assignee) {
    throw new ApiError(400, "Người phụ trách không hợp lệ.", "VALIDATION_ERROR", [
      { field: "assigneeId", message: "Người được chọn không còn trong nhóm." },
    ]);
  }
  if (assignee.id === task.assignee.id) return task;
  const updatedAt = new Date(Math.max(Date.now(), Date.parse(task.updatedAt) + 1)).toISOString();
  const updated = { ...task, assignee: { ...assignee }, updatedAt };
  group.tasks[index] = updated;
  return updated;
}

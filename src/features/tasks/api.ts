import { ApiError, apiFetch } from "@/lib/api-client";
import type { Page } from "@/lib/api-types";
import { normalizeTaskListQuery } from "@/features/tasks/format";
import { MOCK_GROUP_TASK_STORES } from "@/features/tasks/mock-data";
import type {
  CreateTaskRequest,
  GroupMemberApiItem,
  ReassignTaskRequest,
  TaskDetail,
  TaskGroupContext,
  TaskListQuery,
  TaskMemberOption,
  TaskSummary,
} from "@/features/tasks/types";

type ApiCallOptions = {
  signal?: AbortSignal;
};

/**
 * TODO(#20): Xoá bộ nhớ tạm trong phiên này khi nối API thật GET danh sách/chi tiết nhiệm vụ (BE #23).
 * Lưu các nhiệm vụ vừa tạo qua `POST /api/groups/{groupId}/tasks` để hai hàm đọc danh sách/chi tiết
 * vẫn hiển thị và lọc được ngay trên giao diện trong khi chờ BE #23.
 */
const sessionCreatedTasksByGroup = new Map<number, TaskDetail[]>();

// TODO(#20): Xoá hàm ghi tạm này cùng `sessionCreatedTasksByGroup` khi nối BE #23.
function recordSessionCreatedTask(groupId: number, created: TaskDetail): void {
  const existing = sessionCreatedTasksByGroup.get(groupId) ?? [];
  const next = [
    ...existing.filter((item) => item.id !== created.id),
    {
      ...created,
      assignee: { ...created.assignee },
      creator: { ...created.creator },
    },
  ];
  sessionCreatedTasksByGroup.set(groupId, next);
}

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

function getMockTasksForGroupOrThrow(groupId: number): {
  tasks: TaskDetail[];
  failOnFilteredTasks: boolean;
} {
  if (groupId === 500) {
    throw new ApiError(
      500,
      "Máy chủ đang gặp sự cố. Vui lòng thử lại sau.",
      "INTERNAL_ERROR",
    );
  }
  if (groupId === 999) {
    throw new ApiError(
      404,
      "Không tìm thấy nhóm hoặc bạn không thuộc nhóm này.",
      "NOT_FOUND",
    );
  }

  const store = MOCK_GROUP_TASK_STORES.get(groupId);
  const createdInSession = sessionCreatedTasksByGroup.get(groupId) ?? [];
  const createdIds = new Set(createdInSession.map((item) => item.id));
  const baseTasks = (store?.tasks ?? []).filter(
    (item) => !createdIds.has(item.id),
  );

  return {
    tasks: [...baseTasks, ...createdInSession],
    failOnFilteredTasks: Boolean(store?.failOnFilteredTasks),
  };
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

  const store = getMockTasksForGroupOrThrow(groupId);
  if (store.failOnFilteredTasks && hasFilter) {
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
  const items = matched
    .slice(start, start + normalized.size)
    .map(toTaskSummary);
  const totalItems = matched.length;
  const totalPages =
    totalItems === 0 ? 0 : Math.ceil(totalItems / normalized.size);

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

  const store = getMockTasksForGroupOrThrow(groupId);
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
export async function createTask(
  groupId: number,
  body: CreateTaskRequest,
): Promise<TaskDetail> {
  const created = await apiFetch<TaskDetail>(`/api/groups/${groupId}/tasks`, {
    method: "POST",
    body,
  });
  recordSessionCreatedTask(groupId, created);
  return created;
}

/** Phân công lại người phụ trách nhiệm vụ qua `PATCH /api/groups/{groupId}/tasks/{taskId}/assignee` (BE #21). */
export async function reassignTask(
  groupId: number,
  taskId: number,
  body: ReassignTaskRequest,
): Promise<TaskDetail> {
  const updated = await apiFetch<TaskDetail>(
    `/api/groups/${groupId}/tasks/${taskId}/assignee`,
    {
      method: "PATCH",
      body,
    },
  );
  recordSessionCreatedTask(groupId, updated);
  return updated;
}

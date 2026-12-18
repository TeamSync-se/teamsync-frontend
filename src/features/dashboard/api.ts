import {
  buildVietnamUtcIso,
  getVietnamDateOffset,
} from "@/features/dashboard/format";
import type {
  DashboardData,
  DashboardGroupOption,
  DashboardMeetingItem,
  DashboardQuery,
  DashboardTaskItem,
} from "@/features/dashboard/types";
import { ApiError, apiFetch, type FieldError } from "@/lib/api-client";

export const DASHBOARD_TASK_PAGE_SIZE = 20;
export const DASHBOARD_MAX_PAGE_SIZE = 100;
export const DASHBOARD_PREVIEW_LIMIT = 5;

const GROUP_SE = { id: 1, name: "Đồ án Công nghệ phần mềm" };
const GROUP_WEB = { id: 2, name: "Phát triển ứng dụng Web" };

const MOCK_TASK_SPECS: ReadonlyArray<{
  id: number;
  group: typeof GROUP_SE;
  title: string;
  status: DashboardTaskItem["status"];
  dayOffset: number;
}> = [
  { id: 101, group: GROUP_SE, title: "Chốt đặc tả luồng xác thực JWT", status: "IN_PROGRESS", dayOffset: -1 },
  { id: 102, group: GROUP_SE, title: "Thiết kế giao diện đăng nhập", status: "IN_PROGRESS", dayOffset: 0 },
  { id: 103, group: GROUP_WEB, title: "Hoàn thiện bộ lọc danh sách sản phẩm", status: "TODO", dayOffset: 0 },
  { id: 104, group: GROUP_WEB, title: "Xây dựng RESTful API cho module Giỏ hàng", status: "IN_PROGRESS", dayOffset: 1 },
  { id: 105, group: GROUP_SE, title: "Cập nhật sơ đồ ERD cho bảng lời mời", status: "TODO", dayOffset: 2 },
  { id: 106, group: GROUP_WEB, title: "Kiểm thử tích hợp giỏ hàng và thanh toán", status: "TODO", dayOffset: 3 },
  { id: 107, group: GROUP_WEB, title: "Viết tài liệu đặc tả chức năng thanh toán", status: "TODO", dayOffset: 5 },
  { id: 108, group: GROUP_SE, title: "Rà soát test case cho phân hệ xác thực", status: "TODO", dayOffset: 6 },
  { id: 109, group: GROUP_SE, title: "Tối ưu truy vấn danh sách thành viên nhóm", status: "IN_PROGRESS", dayOffset: 7 },
  { id: 110, group: GROUP_WEB, title: "Chuẩn hóa thông báo lỗi form đặt hàng", status: "TODO", dayOffset: 8 },
  { id: 111, group: GROUP_SE, title: "Bổ sung kiểm tra quyền trưởng nhóm", status: "TODO", dayOffset: 9 },
  { id: 112, group: GROUP_WEB, title: "Thiết kế trang chi tiết đơn hàng", status: "IN_PROGRESS", dayOffset: 10 },
  { id: 113, group: GROUP_SE, title: "Viết hướng dẫn chạy kiểm thử cục bộ", status: "TODO", dayOffset: 11 },
  { id: 114, group: GROUP_WEB, title: "Kiểm tra hiển thị di động màn hình hồ sơ", status: "TODO", dayOffset: 12 },
  { id: 115, group: GROUP_SE, title: "Rà soát lại hợp đồng API thông báo", status: "IN_PROGRESS", dayOffset: 13 },
  { id: 116, group: GROUP_WEB, title: "Tổng hợp báo cáo tiến độ sprint 2", status: "TODO", dayOffset: 14 },
  { id: 117, group: GROUP_SE, title: "Kiểm tra xử lý tệp tải lên quá kích thước", status: "TODO", dayOffset: 15 },
  { id: 118, group: GROUP_WEB, title: "Hoàn thiện phân trang danh sách đánh giá", status: "TODO", dayOffset: 16 },
  { id: 119, group: GROUP_SE, title: "Đối chiếu giao diện với thiết kế Slate", status: "IN_PROGRESS", dayOffset: 17 },
  { id: 120, group: GROUP_WEB, title: "Bổ sung dữ liệu mẫu cho môi trường dev", status: "TODO", dayOffset: 18 },
  { id: 121, group: GROUP_SE, title: "Chuẩn bị kịch bản demo cuối kỳ", status: "TODO", dayOffset: 19 },
  { id: 122, group: GROUP_WEB, title: "Đóng gói tài liệu bàn giao nhóm Web", status: "TODO", dayOffset: 20 },
];

function createMockTasks(nowMs: number): DashboardTaskItem[] {
  return MOCK_TASK_SPECS.map((spec) => ({
    id: spec.id,
    title: spec.title,
    groupId: spec.group.id,
    groupName: spec.group.name,
    status: spec.status,
    dueDate: getVietnamDateOffset(spec.dayOffset, nowMs),
  })).sort((a, b) => {
    const dueDiff = a.dueDate.localeCompare(b.dueDate);
    return dueDiff !== 0 ? dueDiff : a.id - b.id;
  });
}

function createMockMeetings(nowMs: number): DashboardMeetingItem[] {
  const today = getVietnamDateOffset(0, nowMs);
  const tomorrow = getVietnamDateOffset(1, nowMs);
  const inTwoDays = getVietnamDateOffset(2, nowMs);
  const inThreeDays = getVietnamDateOffset(3, nowMs);

  return [
    {
      id: 201,
      groupId: GROUP_SE.id,
      groupName: GROUP_SE.name,
      title: "Họp kiểm tra tiến độ",
      status: "CONFIRMED",
      confirmedStartTime: buildVietnamUtcIso(today, 14, 0),
      confirmedEndTime: buildVietnamUtcIso(today, 15, 0),
      externalLink: "https://meet.google.com/cnpm-progress-sync",
      hasMyVote: true,
    },
    {
      id: 202,
      groupId: GROUP_WEB.id,
      groupName: GROUP_WEB.name,
      title: "Bình chọn giờ họp retro tuần 2",
      status: "VOTING",
      confirmedStartTime: null,
      confirmedEndTime: null,
      externalLink: null,
      hasMyVote: false,
    },
    {
      id: 203,
      groupId: GROUP_SE.id,
      groupName: GROUP_SE.name,
      title: "Chốt khung giờ kiểm thử tích hợp",
      status: "VOTING",
      confirmedStartTime: null,
      confirmedEndTime: null,
      externalLink: null,
      hasMyVote: true,
    },
    {
      id: 204,
      groupId: GROUP_WEB.id,
      groupName: GROUP_WEB.name,
      title: "Họp review sprint & demo giao diện",
      status: "CONFIRMED",
      confirmedStartTime: buildVietnamUtcIso(tomorrow, 9, 30),
      confirmedEndTime: buildVietnamUtcIso(tomorrow, 10, 30),
      externalLink: null,
      hasMyVote: true,
    },
    {
      id: 205,
      groupId: GROUP_SE.id,
      groupName: GROUP_SE.name,
      title: "Rà soát thiết kế API thông báo",
      status: "CONFIRMED",
      confirmedStartTime: buildVietnamUtcIso(inTwoDays, 19, 0),
      confirmedEndTime: buildVietnamUtcIso(inTwoDays, 20, 0),
      externalLink: "https://meet.google.com/cnpm-api-review",
      hasMyVote: false,
    },
    {
      id: 206,
      groupId: GROUP_WEB.id,
      groupName: GROUP_WEB.name,
      title: "Bình chọn lịch demo sản phẩm",
      status: "VOTING",
      confirmedStartTime: null,
      confirmedEndTime: null,
      externalLink: null,
      hasMyVote: false,
    },
    {
      id: 207,
      groupId: GROUP_SE.id,
      groupName: GROUP_SE.name,
      title: "Họp tổng kết sprint cuối tuần",
      status: "CONFIRMED",
      confirmedStartTime: buildVietnamUtcIso(inThreeDays, 15, 0),
      confirmedEndTime: buildVietnamUtcIso(inThreeDays, 16, 0),
      externalLink: null,
      hasMyVote: true,
    },
  ];
}

function validatePagination(page: number, size: number): void {
  const fieldErrors: FieldError[] = [];
  if (!Number.isInteger(page) || page < 0) {
    fieldErrors.push({
      field: "page",
      message: "Số trang phải lớn hơn hoặc bằng 0.",
    });
  }
  if (!Number.isInteger(size) || size < 1 || size > DASHBOARD_MAX_PAGE_SIZE) {
    fieldErrors.push({
      field: "size",
      message: `Kích thước trang phải từ 1 đến ${DASHBOARD_MAX_PAGE_SIZE}.`,
    });
  }
  if (fieldErrors.length > 0) {
    throw new ApiError(
      400,
      "Tham số phân trang không hợp lệ.",
      "VALIDATION_ERROR",
      fieldErrors,
    );
  }
}

/**
 * Kiểm tra cuộc họp còn hiệu lực trong khối "Cuộc họp sắp tới":
 * - `VOTING`: luôn giữ.
 * - `CONFIRMED`: chỉ giữ khi `confirmedEndTime` hợp lệ và lớn hơn `nowMs` (`confirmedEndTime > now`).
 */
function isUpcomingMeeting(
  meeting: DashboardMeetingItem,
  nowMs: number,
): boolean {
  if (meeting.status === "VOTING") return true;
  if (!meeting.confirmedEndTime) return false;
  const endMs = Date.parse(meeting.confirmedEndTime);
  return !Number.isNaN(endMs) && endMs > nowMs;
}

/** Lấy danh sách nhóm người gọi đang tham gia từ `GET /api/groups` (BE #11). */
export function getDashboardGroups(
  signal?: AbortSignal,
): Promise<DashboardGroupOption[]> {
  return apiFetch<DashboardGroupOption[]>("/api/groups", { signal });
}

/**
 * Lấy dữ liệu Dashboard cá nhân (chế độ tổng hợp hoặc lọc theo một nhóm).
 * TODO(#27): nối API thật (GET /api/dashboard) khi backend #32 hoàn tất.
 */
export async function getDashboard(
  query: DashboardQuery = {},
  signal?: AbortSignal,
  nowMs = Date.now(),
): Promise<DashboardData> {
  if (signal?.aborted) {
    throw new DOMException("Yêu cầu đã bị hủy", "AbortError");
  }

  const groupId = query.groupId ?? null;
  const page = query.page ?? 0;
  const size = query.size ?? DASHBOARD_TASK_PAGE_SIZE;

  validatePagination(page, size);

  if (groupId !== null && (!Number.isSafeInteger(groupId) || groupId <= 0)) {
    throw new ApiError(400, "Mã nhóm không hợp lệ.", "BAD_REQUEST");
  }

  if (groupId !== null && (groupId === 404 || groupId >= 999)) {
    throw new ApiError(404, "Không tìm thấy nhóm", "NOT_FOUND");
  }

  const matchesGroup = (itemGroupId: number) =>
    groupId === null || itemGroupId === groupId;

  const filteredTasks = createMockTasks(nowMs).filter((task) =>
    matchesGroup(task.groupId),
  );
  const totalTaskItems = filteredTasks.length;
  const totalTaskPages =
    totalTaskItems === 0 ? 0 : Math.ceil(totalTaskItems / size);
  const start = page * size;

  const deadlineCutoff = getVietnamDateOffset(3, nowMs);
  const matchedDeadlines = filteredTasks.filter(
    (task) => task.dueDate <= deadlineCutoff,
  );

  const matchedMeetings = createMockMeetings(nowMs).filter(
    (meeting) =>
      matchesGroup(meeting.groupId) && isUpcomingMeeting(meeting, nowMs),
  );

  return {
    tasks: {
      items: filteredTasks.slice(start, start + size),
      page,
      size,
      totalItems: totalTaskItems,
      totalPages: totalTaskPages,
    },
    upcomingDeadlines: {
      items: matchedDeadlines.slice(0, DASHBOARD_PREVIEW_LIMIT),
      totalItems: matchedDeadlines.length,
    },
    upcomingMeetings: {
      items: matchedMeetings.slice(0, DASHBOARD_PREVIEW_LIMIT),
      totalItems: matchedMeetings.length,
    },
  };
}

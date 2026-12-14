import {
  buildVietnamUtcIso,
  getVietnamDateOffset,
} from "@/features/dashboard/format";
import type {
  DashboardData,
  DashboardGroupOption,
  DashboardMeetingItem,
  DashboardTaskItem,
} from "@/features/dashboard/types";
import { ApiError } from "@/lib/api-client";

const MOCK_GROUPS: DashboardGroupOption[] = [
  { id: 1, name: "Đồ án Công nghệ phần mềm" },
  { id: 2, name: "Phát triển ứng dụng Web" },
];

function createMockTasks(): DashboardTaskItem[] {
  return [
    {
      id: 101,
      groupId: 1,
      groupName: "Đồ án Công nghệ phần mềm",
      title: "Thiết kế giao diện đăng nhập",
      description: "Module Tài khoản người dùng",
      status: "IN_PROGRESS",
      dueDate: getVietnamDateOffset(0),
    },
    {
      id: 102,
      groupId: 2,
      groupName: "Phát triển ứng dụng Web",
      title: "Xây dựng RESTful API cho module Giỏ hàng",
      description: "Backend / Node Express",
      status: "IN_PROGRESS",
      dueDate: getVietnamDateOffset(1),
    },
    {
      id: 103,
      groupId: 2,
      groupName: "Phát triển ứng dụng Web",
      title: "Viết tài liệu đặc tả chức năng thanh toán",
      description: "Tài liệu kiến trúc hệ thống",
      status: "TODO",
      dueDate: getVietnamDateOffset(5),
    },
    {
      id: 104,
      groupId: 1,
      groupName: "Đồ án Công nghệ phần mềm",
      title: "Rà soát test case cho phân hệ xác thực",
      description: "Kiểm thử phần mềm & bảo mật",
      status: "TODO",
      dueDate: getVietnamDateOffset(8),
    },
  ];
}

function createMockMeetings(): DashboardMeetingItem[] {
  const today = getVietnamDateOffset(0);
  const inTwoDays = getVietnamDateOffset(2);

  return [
    {
      id: 201,
      groupId: 1,
      groupName: "Đồ án Công nghệ phần mềm",
      title: "Họp kiểm tra tiến độ",
      status: "CONFIRMED",
      confirmedStartTime: buildVietnamUtcIso(today, 14, 0),
      confirmedEndTime: buildVietnamUtcIso(today, 15, 0),
      externalLink: "https://meet.google.com/cnpm-progress-sync",
    },
    {
      id: 202,
      groupId: 2,
      groupName: "Phát triển ứng dụng Web",
      title: "Họp review sprint & demo giao diện",
      status: "CONFIRMED",
      confirmedStartTime: buildVietnamUtcIso(inTwoDays, 9, 30),
      confirmedEndTime: buildVietnamUtcIso(inTwoDays, 10, 30),
      externalLink: null,
    },
    {
      id: 203,
      groupId: 2,
      groupName: "Phát triển ứng dụng Web",
      title: "Bình chọn giờ họp retro tuần 2",
      status: "VOTING",
      confirmedStartTime: null,
      confirmedEndTime: null,
      externalLink: null,
    },
  ];
}

/**
 * Lấy dữ liệu Dashboard cá nhân (chế độ tổng hợp hoặc lọc theo một nhóm).
 * TODO(#27): nối API thật (GET /api/dashboard) khi backend #32 hoàn tất.
 */
export async function getDashboard(
  groupId: number | null,
  signal?: AbortSignal,
): Promise<DashboardData> {
  if (signal?.aborted) {
    throw new DOMException("Yêu cầu đã bị hủy", "AbortError");
  }

  const allTasks = createMockTasks();
  const allMeetings = createMockMeetings();
  const deadlineCutoff = getVietnamDateOffset(3);
  const allUpcomingDeadlines = allTasks.filter(
    (task) => task.status !== "DONE" && task.dueDate <= deadlineCutoff,
  );

  if (groupId === null) {
    return {
      selectedGroupId: null,
      groups: MOCK_GROUPS,
      assignedTasks: allTasks,
      upcomingDeadlines: allUpcomingDeadlines,
      upcomingMeetings: allMeetings,
    };
  }

  const groupExists = MOCK_GROUPS.some((group) => group.id === groupId);
  if (!groupExists) {
    throw new ApiError(
      404,
      "Không tìm thấy nhóm hoặc bạn không có quyền truy cập nhóm này.",
      "NOT_FOUND",
    );
  }

  return {
    selectedGroupId: groupId,
    groups: MOCK_GROUPS,
    assignedTasks: allTasks.filter((task) => task.groupId === groupId),
    upcomingDeadlines: allUpcomingDeadlines.filter(
      (task) => task.groupId === groupId,
    ),
    upcomingMeetings: allMeetings.filter(
      (meeting) => meeting.groupId === groupId,
    ),
  };
}

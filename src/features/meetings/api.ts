import {
  isValidExternalMeetingUrl,
  toUtcIsoSeconds,
} from "@/features/meetings/format";
import {
  applyMockMeetingVotes,
  getMockMeetingDetail,
  getMockMeetingVotes,
  getMockVoteOverview,
  registerCreatedMeetingDetail,
} from "@/features/meetings/mock-meeting-details";
import { ApiError } from "@/lib/api-client";
import type { Page } from "@/lib/api-types";
import type {
  CreateMeetingInput,
  GetGroupMeetingsParams,
  MeetingDetail,
  MeetingFilterStatus,
  MeetingMemberOption,
  MeetingSummary,
  MeetingVotesSummary,
  SubmitVotesInput,
  SubmitVotesResult,
} from "@/features/meetings/types";

type MockMeetingEntry = {
  summary: Omit<MeetingSummary, "groupId">;
  earliestSlotStartTime?: string;
};

const MOCK_MEMBERS: MeetingMemberOption[] = [
  {
    id: 1,
    fullName: "Nguyễn Minh Tuấn",
    role: "LEADER",
    isCurrentUser: true,
  },
  {
    id: 2,
    fullName: "Lê Hoàng An",
    role: "MEMBER",
    isCurrentUser: false,
  },
  {
    id: 3,
    fullName: "Trần Thái Bình",
    role: "MEMBER",
    isCurrentUser: false,
  },
  {
    id: 4,
    fullName: "Phạm Quỳnh Chi",
    role: "MEMBER",
    isCurrentUser: false,
  },
  {
    id: 5,
    fullName: "Hoàng Tiến Dũng",
    role: "MEMBER",
    isCurrentUser: false,
  },
];

const createdMeetingsByGroup = new Map<number, MockMeetingEntry[]>();
let nextMockMeetingId = 100;
let nextMockSlotId = 1000;

const MOCK_MEETINGS: MockMeetingEntry[] = [
  {
    summary: {
      id: 10,
      title: "Họp kiểm tra tiến độ sprint 2",
      description:
        "Rà soát các API đã hoàn thiện và thống nhất kế hoạch tích hợp giữa frontend và backend.",
      status: "VOTING",
      externalLink: null,
      confirmedStartTime: null,
      confirmedEndTime: null,
      creator: { id: 1, fullName: "Nguyễn Minh Tuấn" },
      totalInvited: 5,
      totalVoted: 4,
      hasMyVote: false,
      slotCount: 3,
      isInvited: true,
      createdAt: "2026-11-26T07:00:00Z",
    },
    earliestSlotStartTime: "2027-01-10T02:00:00Z",
  },
  {
    summary: {
      id: 11,
      title: "Họp thống nhất hợp đồng API giai đoạn 2",
      description:
        "Đối chiếu trường dữ liệu, mã lỗi Problem Details và luồng thông báo trong ứng dụng.",
      status: "VOTING",
      externalLink: "https://meet.google.com/cnpm-api-sync",
      confirmedStartTime: null,
      confirmedEndTime: null,
      creator: { id: 2, fullName: "Lê Hoàng An" },
      totalInvited: 5,
      totalVoted: 3,
      hasMyVote: true,
      slotCount: 2,
      isInvited: true,
      createdAt: "2026-11-27T04:00:00Z",
    },
    earliestSlotStartTime: "2027-01-12T07:00:00Z",
  },
  {
    summary: {
      id: 12,
      title: "Họp nhóm thiết kế giao diện",
      description:
        "Rà soát lại khoảng cách 8px và trạng thái hiển thị trên màn hình điện thoại 360px.",
      status: "VOTING",
      externalLink: null,
      confirmedStartTime: null,
      confirmedEndTime: null,
      creator: { id: 4, fullName: "Phạm Quỳnh Chi" },
      totalInvited: 3,
      totalVoted: 2,
      hasMyVote: false,
      slotCount: 2,
      isInvited: false,
      createdAt: "2026-11-28T01:30:00Z",
    },
    earliestSlotStartTime: "2027-01-14T02:00:00Z",
  },
  {
    summary: {
      id: 8,
      title: "Họp phân chia nhiệm vụ",
      description:
        "Thảo luận kiến trúc hệ thống tổng quan và phân bổ đầu việc cho các thành viên.",
      status: "CONFIRMED",
      externalLink: "https://meet.google.com/xyz-abcd-efg",
      confirmedStartTime: "2027-01-15T02:00:00Z",
      confirmedEndTime: "2027-01-15T03:30:00Z",
      creator: { id: 1, fullName: "Nguyễn Minh Tuấn" },
      totalInvited: 5,
      totalVoted: 5,
      hasMyVote: true,
      slotCount: 2,
      isInvited: true,
      createdAt: "2026-11-20T03:00:00Z",
    },
  },
  {
    summary: {
      id: 9,
      title: "Họp rà soát kịch bản kiểm thử",
      description:
        "Kiểm tra lại danh sách ca kiểm thử tích hợp trước khi nghiệm thu Milestone 1.",
      status: "CONFIRMED",
      externalLink: null,
      confirmedStartTime: "2027-01-20T07:00:00Z",
      confirmedEndTime: "2027-01-20T08:30:00Z",
      creator: { id: 3, fullName: "Trần Thái Bình" },
      totalInvited: 4,
      totalVoted: 4,
      hasMyVote: true,
      slotCount: 3,
      isInvited: true,
      createdAt: "2026-11-22T05:00:00Z",
    },
  },
  {
    summary: {
      id: 5,
      title: "Họp khởi động đồ án CNPM",
      description:
        "Chốt đề tài, phạm vi Milestone 1 và công cụ quản lý mã nguồn cho cả nhóm.",
      status: "CONFIRMED",
      externalLink: "https://meet.google.com/cba-zyxw-vut",
      confirmedStartTime: "2026-11-05T02:00:00Z",
      confirmedEndTime: "2026-11-05T03:30:00Z",
      creator: { id: 1, fullName: "Nguyễn Minh Tuấn" },
      totalInvited: 5,
      totalVoted: 5,
      hasMyVote: true,
      slotCount: 2,
      isInvited: true,
      createdAt: "2026-11-01T02:00:00Z",
    },
  },
];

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

function isPastMeeting(entry: MockMeetingEntry, nowMs: number): boolean {
  if (entry.summary.status !== "CONFIRMED" || !entry.summary.confirmedEndTime) {
    return false;
  }
  return Date.parse(entry.summary.confirmedEndTime) <= nowMs;
}

function matchesFilter(
  entry: MockMeetingEntry,
  filter: MeetingFilterStatus | undefined,
  nowMs: number,
): boolean {
  const past = isPastMeeting(entry, nowMs);
  if (!filter) return entry.summary.status === "VOTING" || !past;
  if (filter === "ALL") return true;
  if (filter === "VOTING") return entry.summary.status === "VOTING";
  if (filter === "CONFIRMED") return entry.summary.status === "CONFIRMED";
  if (filter === "UPCOMING") {
    return entry.summary.status === "CONFIRMED" && !past;
  }
  return past;
}

function startTimestamp(entry: MockMeetingEntry): number {
  const raw =
    entry.summary.confirmedStartTime ??
    entry.earliestSlotStartTime ??
    entry.summary.createdAt;
  return Date.parse(raw);
}

function compareEntries(
  a: MockMeetingEntry,
  b: MockMeetingEntry,
  nowMs: number,
): number {
  const aPast = isPastMeeting(a, nowMs);
  const bPast = isPastMeeting(b, nowMs);
  if (aPast !== bPast) return aPast ? 1 : -1;

  if (aPast) {
    const diff = startTimestamp(b) - startTimestamp(a);
    return diff !== 0 ? diff : b.summary.id - a.summary.id;
  }

  const startDiff = startTimestamp(a) - startTimestamp(b);
  if (startDiff !== 0) return startDiff;
  const createdDiff =
    Date.parse(a.summary.createdAt) - Date.parse(b.summary.createdAt);
  return createdDiff !== 0 ? createdDiff : a.summary.id - b.summary.id;
}

/** Lấy danh sách cuộc họp của nhóm có phân trang và lọc theo trạng thái. */
export async function getGroupMeetings(
  groupId: number,
  params: GetGroupMeetingsParams = {},
): Promise<Page<MeetingSummary>> {
  // TODO(#26): nối API thật GET /api/groups/{groupId}/meetings (TeamSync-se/teamwork-backend#31) qua apiFetch
  const page = Math.max(0, params.page ?? 0);
  const size = Math.min(100, Math.max(1, params.size ?? 20));

  await waitWithSignal(250, params.signal);

  if (groupId === 999) {
    throw new ApiError(
      404,
      "Không tìm thấy nhóm hoặc bạn không thuộc nhóm này.",
      "NOT_FOUND",
    );
  }

  if (groupId === 500) {
    throw new ApiError(
      500,
      "Máy chủ đang gặp sự cố. Vui lòng thử lại sau.",
      "INTERNAL_ERROR",
    );
  }

  if (groupId === 2) {
    return { items: [], page, size, totalItems: 0, totalPages: 0 };
  }

  const nowMs = Date.now();
  const groupCreatedEntries = createdMeetingsByGroup.get(groupId) ?? [];
  const allGroupMeetings = [...MOCK_MEETINGS, ...groupCreatedEntries];
  const filtered = allGroupMeetings
    .filter((entry) => matchesFilter(entry, params.status, nowMs))
    .sort((a, b) => compareEntries(a, b, nowMs));

  const start = page * size;
  const items = filtered.slice(start, start + size).map((entry) => {
    const overview = getMockVoteOverview(groupId, entry.summary.id);
    return {
      ...entry.summary,
      groupId,
      ...(overview ?? {}),
    };
  });

  return {
    items,
    page,
    size,
    totalItems: filtered.length,
    totalPages: Math.ceil(filtered.length / size),
  };
}

/** Lấy danh sách thành viên hiện tại của nhóm để chọn người tham gia cuộc họp. */
export async function getMeetingMemberOptions(
  groupId: number,
  options: { signal?: AbortSignal } = {},
): Promise<MeetingMemberOption[]> {
  // TODO(#22): nối API thật danh sách thành viên nhóm (TeamSync-se/teamwork-backend#14) qua apiFetch
  await waitWithSignal(200, options.signal);

  if (groupId === 999) {
    throw new ApiError(
      404,
      "Không tìm thấy nhóm hoặc bạn không thuộc nhóm này.",
      "NOT_FOUND",
    );
  }

  if (groupId === 500 || groupId === 3) {
    throw new ApiError(
      500,
      "Không tải được danh sách thành viên nhóm. Vui lòng thử lại.",
      "INTERNAL_ERROR",
    );
  }

  if (groupId === 2) {
    return [MOCK_MEMBERS[0]];
  }

  return MOCK_MEMBERS.map((member) => ({ ...member }));
}

function getAllowedMockMembers(groupId: number): MeetingMemberOption[] {
  if (groupId === 2) return [MOCK_MEMBERS[0]];
  return MOCK_MEMBERS;
}

/** Tạo cuộc họp mới và các khung giờ đề xuất trong nhóm. */
export async function createMeeting(
  groupId: number,
  input: CreateMeetingInput,
): Promise<MeetingDetail> {
  // TODO(#22): nối API thật POST /api/groups/{groupId}/meetings (TeamSync-se/teamwork-backend#27) qua apiFetch
  await waitWithSignal(300);

  if (groupId === 999) {
    throw new ApiError(
      404,
      "Không tìm thấy nhóm hoặc bạn không thuộc nhóm này.",
      "NOT_FOUND",
    );
  }

  if (groupId === 500) {
    throw new ApiError(
      500,
      "Máy chủ đang gặp sự cố. Vui lòng thử lại sau.",
      "INTERNAL_ERROR",
    );
  }

  const trimmedTitle = input.title.trim();
  if (trimmedTitle === "" || trimmedTitle.length > 200) {
    throw new ApiError(400, "Dữ liệu không hợp lệ", "VALIDATION_ERROR", [
      {
        field: "title",
        message:
          trimmedTitle === ""
            ? "Tiêu đề cuộc họp không được để trống"
            : "Tiêu đề cuộc họp tối đa 200 ký tự",
      },
    ]);
  }

  const normalizedDescription =
    input.description && input.description.trim() !== ""
      ? input.description.trim()
      : null;
  if (normalizedDescription !== null && normalizedDescription.length > 2000) {
    throw new ApiError(400, "Dữ liệu không hợp lệ", "VALIDATION_ERROR", [
      {
        field: "description",
        message: "Mô tả cuộc họp tối đa 2000 ký tự",
      },
    ]);
  }

  const normalizedExternalLink =
    input.externalLink && input.externalLink.trim() !== ""
      ? input.externalLink.trim()
      : null;
  if (
    normalizedExternalLink !== null &&
    !isValidExternalMeetingUrl(normalizedExternalLink)
  ) {
    throw new ApiError(400, "Dữ liệu không hợp lệ", "VALIDATION_ERROR", [
      {
        field: "externalLink",
        message:
          "Liên kết họp trực tuyến phải là URL bắt đầu bằng http:// hoặc https://",
      },
    ]);
  }

  const nowMs = Date.now();
  const seenSlotPairs = new Set<string>();
  const normalizedSlots = input.timeSlots.map((slot) => {
    const startMs = Date.parse(slot.startTime);
    const endMs = Date.parse(slot.endTime);
    if (Number.isNaN(startMs) || Number.isNaN(endMs)) {
      throw new ApiError(
        400,
        "Chuỗi thời gian không đúng chuẩn ISO 8601.",
        "BAD_REQUEST",
      );
    }
    if (startMs >= endMs) {
      throw new ApiError(
        400,
        "Thời gian kết thúc phải sau thời gian bắt đầu",
        "INVALID_TIME_SLOT",
      );
    }
    if (startMs <= nowMs) {
      throw new ApiError(
        400,
        "Thời gian bắt đầu phải nằm trong tương lai",
        "INVALID_TIME_SLOT",
      );
    }
    const key = `${startMs}|${endMs}`;
    if (seenSlotPairs.has(key)) {
      throw new ApiError(
        400,
        "Các khung giờ đề xuất không được trùng nhau",
        "INVALID_TIME_SLOT",
      );
    }
    seenSlotPairs.add(key);
    return {
      startMs,
      endMs,
      startTime: toUtcIsoSeconds(slot.startTime),
      endTime: toUtcIsoSeconds(slot.endTime),
    };
  });

  if (normalizedSlots.length === 0 || normalizedSlots.length > 20) {
    throw new ApiError(400, "Dữ liệu không hợp lệ", "VALIDATION_ERROR", [
      {
        field: "timeSlots",
        message:
          normalizedSlots.length === 0
            ? "Phải đề xuất ít nhất 1 khung giờ họp"
            : "Tối đa 20 khung giờ đề xuất",
      },
    ]);
  }

  const allowedMembers = getAllowedMockMembers(groupId);
  const membersById = new Map(allowedMembers.map((m) => [m.id, m]));
  const creatorMember =
    allowedMembers.find((m) => m.isCurrentUser) ?? MOCK_MEMBERS[0];

  const participantIds = new Set<number>([creatorMember.id]);
  for (const id of input.invitedUserIds ?? []) {
    if (!membersById.has(id)) {
      throw new ApiError(
        400,
        "Có thành viên được mời không thuộc nhóm",
        "INVALID_PARTICIPANT",
      );
    }
    participantIds.add(id);
  }

  const sortedSlots = normalizedSlots
    .map((slot) => ({
      id: nextMockSlotId++,
      startTime: slot.startTime,
      endTime: slot.endTime,
    }))
    .sort((a, b) => {
      const startDiff = Date.parse(a.startTime) - Date.parse(b.startTime);
      if (startDiff !== 0) return startDiff;
      const endDiff = Date.parse(a.endTime) - Date.parse(b.endTime);
      return endDiff !== 0 ? endDiff : a.id - b.id;
    });

  const participants = Array.from(participantIds)
    .map((id) => {
      const member = membersById.get(id) ?? creatorMember;
      return { id: member.id, fullName: member.fullName };
    })
    .sort((a, b) => {
      const nameDiff = a.fullName.localeCompare(b.fullName, "vi");
      return nameDiff !== 0 ? nameDiff : a.id - b.id;
    });

  const meetingId = nextMockMeetingId++;
  const createdAt = toUtcIsoSeconds(new Date(nowMs).toISOString());

  const detail: MeetingDetail = {
    id: meetingId,
    groupId,
    title: trimmedTitle,
    description: normalizedDescription,
    externalLink: normalizedExternalLink,
    status: "VOTING",
    confirmedSlotId: null,
    confirmedStartTime: null,
    confirmedEndTime: null,
    creator: { id: creatorMember.id, fullName: creatorMember.fullName },
    isInvited: true,
    totalInvited: participants.length,
    participants,
    timeSlots: sortedSlots,
    createdAt,
    updatedAt: createdAt,
  };

  const existingCreated = createdMeetingsByGroup.get(groupId) ?? [];
  createdMeetingsByGroup.set(groupId, [
    ...existingCreated,
    {
      summary: {
        id: detail.id,
        title: detail.title,
        description: detail.description,
        status: detail.status,
        externalLink: detail.externalLink,
        confirmedStartTime: null,
        confirmedEndTime: null,
        creator: detail.creator,
        totalInvited: detail.totalInvited,
        totalVoted: 0,
        hasMyVote: false,
        slotCount: detail.timeSlots.length,
        isInvited: true,
        createdAt: detail.createdAt,
      },
      earliestSlotStartTime: detail.timeSlots[0]?.startTime,
    },
  ]);

  registerCreatedMeetingDetail(detail);

  return detail;
}

/** Lấy chi tiết một cuộc họp thuộc nhóm. */
export async function getMeetingDetail(
  groupId: number,
  meetingId: number,
  options: { signal?: AbortSignal } = {},
): Promise<MeetingDetail> {
  // TODO(#23): nối API thật GET /api/groups/{groupId}/meetings/{meetingId} (TeamSync-se/teamwork-backend#31) qua apiFetch
  await waitWithSignal(200, options.signal);

  if (groupId === 999 || meetingId === 999) {
    throw new ApiError(
      404,
      "Không tìm thấy cuộc họp hoặc bạn không thuộc nhóm này.",
      "NOT_FOUND",
    );
  }

  if (groupId === 500 || meetingId === 500) {
    throw new ApiError(
      500,
      "Không tải được chi tiết cuộc họp. Vui lòng thử lại sau.",
      "INTERNAL_ERROR",
    );
  }

  const detail = getMockMeetingDetail(groupId, meetingId);
  if (!detail) {
    throw new ApiError(
      404,
      "Không tìm thấy cuộc họp hoặc bạn không thuộc nhóm này.",
      "NOT_FOUND",
    );
  }

  return detail;
}

/** Lấy tổng hợp bình chọn và các khung giờ người dùng hiện tại đã chọn. */
export async function getMeetingVotes(
  groupId: number,
  meetingId: number,
  options: { signal?: AbortSignal } = {},
): Promise<MeetingVotesSummary> {
  // TODO(#23): nối API thật GET /api/groups/{groupId}/meetings/{meetingId}/votes (TeamSync-se/teamwork-backend#29) qua apiFetch
  await waitWithSignal(200, options.signal);

  if (groupId === 999 || meetingId === 999) {
    throw new ApiError(
      404,
      "Không tìm thấy cuộc họp hoặc bạn không thuộc nhóm này.",
      "NOT_FOUND",
    );
  }

  if (groupId === 500 || meetingId === 500) {
    throw new ApiError(
      500,
      "Không tải được dữ liệu bình chọn cuộc họp. Vui lòng thử lại sau.",
      "INTERNAL_ERROR",
    );
  }

  const votes = getMockMeetingVotes(groupId, meetingId);
  if (!votes) {
    throw new ApiError(
      404,
      "Không tìm thấy cuộc họp hoặc bạn không thuộc nhóm này.",
      "NOT_FOUND",
    );
  }

  return votes;
}

/** Gửi, cập nhật hoặc hủy toàn bộ bình chọn khung giờ họp của người dùng hiện tại. */
export async function submitMeetingVotes(
  groupId: number,
  meetingId: number,
  input: SubmitVotesInput,
): Promise<SubmitVotesResult> {
  // TODO(#23): nối API thật POST /api/groups/{groupId}/meetings/{meetingId}/votes (TeamSync-se/teamwork-backend#28) qua apiFetch
  await waitWithSignal(250);

  if (groupId === 999 || meetingId === 999) {
    throw new ApiError(
      404,
      "Không tìm thấy cuộc họp hoặc bạn không thuộc nhóm này.",
      "NOT_FOUND",
    );
  }

  if (groupId === 500 || meetingId === 500) {
    throw new ApiError(
      500,
      "Máy chủ đang gặp sự cố. Vui lòng thử lại sau.",
      "INTERNAL_ERROR",
    );
  }

  if (
    !Array.isArray(input.selectedSlotIds) ||
    input.selectedSlotIds.some(
      (id) => typeof id !== "number" || !Number.isInteger(id) || id <= 0,
    )
  ) {
    throw new ApiError(400, "Dữ liệu bình chọn không hợp lệ.", "VALIDATION_ERROR", [
      {
        field: "selectedSlotIds",
        message: "Danh sách khung giờ bình chọn không hợp lệ.",
      },
    ]);
  }

  return applyMockMeetingVotes(groupId, meetingId, input.selectedSlotIds);
}

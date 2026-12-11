import { ApiError } from "@/lib/api-client";
import type {
  MeetingDetail,
  MeetingUserSummary,
  MeetingVotesSummary,
  SubmitVotesResult,
} from "@/features/meetings/types";

const CURRENT_USER_ID = 1;

const ALL_USERS: Record<number, MeetingUserSummary> = {
  1: { id: 1, fullName: "Nguyễn Minh Tuấn" },
  2: { id: 2, fullName: "Lê Hoàng An" },
  3: { id: 3, fullName: "Trần Thái Bình" },
  4: { id: 4, fullName: "Phạm Quỳnh Chi" },
  5: { id: 5, fullName: "Hoàng Tiến Dũng" },
};

type StoredMockMeeting = {
  detail: MeetingDetail;
  votesByUserId: Map<number, number[]>;
};

const SEED_ENTRIES: Array<{
  detail: Omit<MeetingDetail, "groupId">;
  votes: Record<number, number[]>;
}> = [
  {
    detail: {
      id: 10,
      title: "Họp kiểm tra tiến độ sprint 2",
      description:
        "Rà soát các API đã hoàn thiện và thống nhất kế hoạch tích hợp giữa frontend và backend.",
      externalLink: null,
      status: "VOTING",
      confirmedSlotId: null,
      confirmedStartTime: null,
      confirmedEndTime: null,
      creator: ALL_USERS[1],
      isInvited: true,
      totalInvited: 5,
      participants: sortUsers([1, 2, 3, 4, 5]),
      timeSlots: [
        {
          id: 101,
          startTime: "2027-01-10T02:00:00Z",
          endTime: "2027-01-10T03:00:00Z",
        },
        {
          id: 102,
          startTime: "2027-01-10T07:00:00Z",
          endTime: "2027-01-10T08:30:00Z",
        },
        {
          id: 103,
          startTime: "2027-01-11T12:00:00Z",
          endTime: "2027-01-11T13:00:00Z",
        },
      ],
      createdAt: "2026-11-26T07:00:00Z",
      updatedAt: "2026-11-26T07:00:00Z",
    },
    votes: { 2: [101, 102], 3: [102, 103], 4: [101, 102], 5: [101, 103] },
  },
  {
    detail: {
      id: 11,
      title: "Họp thống nhất hợp đồng API giai đoạn 2",
      description:
        "Đối chiếu trường dữ liệu, mã lỗi Problem Details và luồng thông báo trong ứng dụng.",
      externalLink: "https://meet.google.com/cnpm-api-sync",
      status: "VOTING",
      confirmedSlotId: null,
      confirmedStartTime: null,
      confirmedEndTime: null,
      creator: ALL_USERS[2],
      isInvited: true,
      totalInvited: 5,
      participants: sortUsers([1, 2, 3, 4, 5]),
      timeSlots: [
        {
          id: 111,
          startTime: "2027-01-12T07:00:00Z",
          endTime: "2027-01-12T08:00:00Z",
        },
        {
          id: 112,
          startTime: "2027-01-13T02:00:00Z",
          endTime: "2027-01-13T03:00:00Z",
        },
      ],
      createdAt: "2026-11-27T04:00:00Z",
      updatedAt: "2026-11-27T04:00:00Z",
    },
    votes: { 1: [111], 2: [111, 112], 4: [111] },
  },
  {
    detail: {
      id: 12,
      title: "Họp nhóm thiết kế giao diện",
      description:
        "Rà soát lại khoảng cách 8px và trạng thái hiển thị trên màn hình điện thoại 360px.",
      externalLink: null,
      status: "VOTING",
      confirmedSlotId: null,
      confirmedStartTime: null,
      confirmedEndTime: null,
      creator: ALL_USERS[4],
      isInvited: false,
      totalInvited: 3,
      participants: sortUsers([2, 4, 5]),
      timeSlots: [
        {
          id: 121,
          startTime: "2027-01-14T02:00:00Z",
          endTime: "2027-01-14T03:00:00Z",
        },
        {
          id: 122,
          startTime: "2027-01-14T07:00:00Z",
          endTime: "2027-01-14T08:00:00Z",
        },
      ],
      createdAt: "2026-11-28T01:30:00Z",
      updatedAt: "2026-11-28T01:30:00Z",
    },
    votes: { 4: [121], 5: [121, 122] },
  },
  {
    detail: {
      id: 13,
      title: "Họp tổng kết và chuẩn bị demo Milestone 1",
      description:
        "Thống nhất kịch bản chạy thử các tính năng bắt buộc và rà soát tài liệu trước buổi chấm.",
      externalLink: null,
      status: "VOTING",
      confirmedSlotId: null,
      confirmedStartTime: null,
      confirmedEndTime: null,
      creator: ALL_USERS[1],
      isInvited: true,
      totalInvited: 4,
      participants: sortUsers([1, 2, 3, 4]),
      timeSlots: [
        {
          id: 131,
          startTime: "2027-01-16T02:00:00Z",
          endTime: "2027-01-16T03:00:00Z",
        },
        {
          id: 132,
          startTime: "2027-01-16T07:00:00Z",
          endTime: "2027-01-16T08:00:00Z",
        },
        {
          id: 133,
          startTime: "2027-01-17T02:00:00Z",
          endTime: "2027-01-17T03:30:00Z",
        },
      ],
      createdAt: "2026-11-29T03:00:00Z",
      updatedAt: "2026-11-29T03:00:00Z",
    },
    votes: {},
  },
  {
    detail: {
      id: 8,
      title: "Họp phân chia nhiệm vụ",
      description:
        "Thảo luận kiến trúc hệ thống tổng quan và phân bổ đầu việc cho các thành viên.",
      externalLink: "https://meet.google.com/xyz-abcd-efg",
      status: "CONFIRMED",
      confirmedSlotId: 81,
      confirmedStartTime: "2027-01-15T02:00:00Z",
      confirmedEndTime: "2027-01-15T03:30:00Z",
      creator: ALL_USERS[1],
      isInvited: true,
      totalInvited: 5,
      participants: sortUsers([1, 2, 3, 4, 5]),
      timeSlots: [
        {
          id: 81,
          startTime: "2027-01-15T02:00:00Z",
          endTime: "2027-01-15T03:30:00Z",
        },
        {
          id: 82,
          startTime: "2027-01-15T07:00:00Z",
          endTime: "2027-01-15T08:30:00Z",
        },
      ],
      createdAt: "2026-11-20T03:00:00Z",
      updatedAt: "2026-11-25T09:15:00Z",
    },
    votes: { 1: [81], 2: [81], 3: [81, 82], 4: [81], 5: [81, 82] },
  },
  {
    detail: {
      id: 9,
      title: "Họp rà soát kịch bản kiểm thử",
      description:
        "Kiểm tra lại danh sách ca kiểm thử tích hợp trước khi nghiệm thu Milestone 1.",
      externalLink: null,
      status: "CONFIRMED",
      confirmedSlotId: 91,
      confirmedStartTime: "2027-01-20T07:00:00Z",
      confirmedEndTime: "2027-01-20T08:30:00Z",
      creator: ALL_USERS[3],
      isInvited: true,
      totalInvited: 4,
      participants: sortUsers([1, 2, 3, 4]),
      timeSlots: [
        {
          id: 91,
          startTime: "2027-01-20T07:00:00Z",
          endTime: "2027-01-20T08:30:00Z",
        },
        {
          id: 92,
          startTime: "2027-01-21T02:00:00Z",
          endTime: "2027-01-21T03:30:00Z",
        },
        {
          id: 93,
          startTime: "2027-01-21T07:00:00Z",
          endTime: "2027-01-21T08:30:00Z",
        },
      ],
      createdAt: "2026-11-22T05:00:00Z",
      updatedAt: "2026-11-24T04:00:00Z",
    },
    votes: { 1: [91], 2: [91, 92], 3: [91], 4: [91, 93] },
  },
  {
    detail: {
      id: 5,
      title: "Họp khởi động đồ án CNPM",
      description:
        "Chốt đề tài, phạm vi Milestone 1 và công cụ quản lý mã nguồn cho cả nhóm.",
      externalLink: "https://meet.google.com/cba-zyxw-vut",
      status: "CONFIRMED",
      confirmedSlotId: 51,
      confirmedStartTime: "2026-11-05T02:00:00Z",
      confirmedEndTime: "2026-11-05T03:30:00Z",
      creator: ALL_USERS[1],
      isInvited: true,
      totalInvited: 5,
      participants: sortUsers([1, 2, 3, 4, 5]),
      timeSlots: [
        {
          id: 51,
          startTime: "2026-11-05T02:00:00Z",
          endTime: "2026-11-05T03:30:00Z",
        },
        {
          id: 52,
          startTime: "2026-11-05T07:00:00Z",
          endTime: "2026-11-05T08:30:00Z",
        },
      ],
      createdAt: "2026-11-01T02:00:00Z",
      updatedAt: "2026-11-02T03:00:00Z",
    },
    votes: { 1: [51], 2: [51], 3: [51], 4: [51, 52], 5: [51] },
  },
];

const meetingStore = new Map<string, StoredMockMeeting>();

function sortUsers(ids: number[]): MeetingUserSummary[] {
  return ids
    .map((id) => ALL_USERS[id])
    .filter((user): user is MeetingUserSummary => Boolean(user))
    .sort((a, b) => {
      const nameDiff = a.fullName.localeCompare(b.fullName, "vi");
      return nameDiff !== 0 ? nameDiff : a.id - b.id;
    });
}

function storeKey(groupId: number, meetingId: number): string {
  return `${groupId}:${meetingId}`;
}

function cloneDetail(detail: MeetingDetail): MeetingDetail {
  return {
    ...detail,
    creator: { ...detail.creator },
    participants: detail.participants.map((p) => ({ ...p })),
    timeSlots: detail.timeSlots.map((slot) => ({ ...slot })),
  };
}

function getOrSeedEntry(
  groupId: number,
  meetingId: number,
): StoredMockMeeting | null {
  const key = storeKey(groupId, meetingId);
  const existing = meetingStore.get(key);
  if (existing) return existing;
  if (groupId === 2) return null;

  const seed = SEED_ENTRIES.find((item) => item.detail.id === meetingId);
  if (!seed) return null;

  const votesByUserId = new Map<number, number[]>();
  for (const [rawUserId, slotIds] of Object.entries(seed.votes)) {
    votesByUserId.set(Number(rawUserId), [...slotIds]);
  }
  const created: StoredMockMeeting = {
    detail: cloneDetail({ ...seed.detail, groupId }),
    votesByUserId,
  };
  meetingStore.set(key, created);
  return created;
}

/** Lưu cuộc họp vừa tạo ở FE #22 vào kho dữ liệu giả để màn hình 5.3 đọc được ngay. */
export function registerCreatedMeetingDetail(detail: MeetingDetail): void {
  meetingStore.set(storeKey(detail.groupId, detail.id), {
    detail: cloneDetail(detail),
    votesByUserId: new Map<number, number[]>(),
  });
}

/** Đồng bộ chi tiết cuộc họp sau khi chốt lịch thành công để giữ nhất quán nếu dữ liệu đọc vẫn đang dùng mock. */
export function syncConfirmedMeetingDetail(detail: MeetingDetail): void {
  const key = storeKey(detail.groupId, detail.id);
  const existing = meetingStore.get(key);
  if (existing) {
    existing.detail = cloneDetail(detail);
    return;
  }
  meetingStore.set(key, {
    detail: cloneDetail(detail),
    votesByUserId: new Map<number, number[]>(),
  });
}

/** Lấy bản sao chi tiết cuộc họp từ kho dữ liệu giả. */
export function getMockMeetingDetail(
  groupId: number,
  meetingId: number,
): MeetingDetail | null {
  const entry = getOrSeedEntry(groupId, meetingId);
  return entry ? cloneDetail(entry.detail) : null;
}

/** Tính tổng hợp bình chọn và cờ gợi ý `isSuggested` từ kho dữ liệu giả. */
export function getMockMeetingVotes(
  groupId: number,
  meetingId: number,
): MeetingVotesSummary | null {
  const entry = getOrSeedEntry(groupId, meetingId);
  if (!entry) return null;

  const { detail, votesByUserId } = entry;
  const participants = detail.participants.map((participant) => {
    const selected = votesByUserId.get(participant.id) ?? [];
    return {
      id: participant.id,
      fullName: participant.fullName,
      hasVoted: selected.length > 0,
    };
  });

  const rawSlots = detail.timeSlots.map((slot) => {
    const voters = detail.participants
      .filter((participant) =>
        (votesByUserId.get(participant.id) ?? []).includes(slot.id),
      )
      .map((participant) => ({ ...participant }));
    return {
      id: slot.id,
      startTime: slot.startTime,
      endTime: slot.endTime,
      voteCount: voters.length,
      voters,
    };
  });

  const maxVoteCount = rawSlots.reduce(
    (max, slot) => Math.max(max, slot.voteCount),
    0,
  );
  const mySelected = detail.isInvited
    ? [...(votesByUserId.get(CURRENT_USER_ID) ?? [])]
    : [];

  return {
    meetingId: detail.id,
    status: detail.status,
    totalInvited: detail.totalInvited,
    totalVoted: participants.filter((p) => p.hasVoted).length,
    mySelectedSlotIds: mySelected,
    participants,
    timeSlots: rawSlots.map((slot) => ({
      ...slot,
      isSuggested: maxVoteCount > 0 && slot.voteCount === maxVoteCount,
    })),
  };
}

/** Cập nhật bình chọn của người dùng hiện tại trong kho dữ liệu giả theo quy tắc BE #28. */
export function applyMockMeetingVotes(
  groupId: number,
  meetingId: number,
  selectedSlotIds: number[],
): SubmitVotesResult {
  const entry = getOrSeedEntry(groupId, meetingId);
  if (!entry) {
    throw new ApiError(404, "Không tìm thấy cuộc họp trong nhóm.", "NOT_FOUND");
  }

  const { detail, votesByUserId } = entry;
  if (!detail.isInvited) {
    throw new ApiError(
      403,
      "Bạn không nằm trong danh sách mời bình chọn cuộc họp này.",
      "FORBIDDEN",
    );
  }
  if (detail.status === "CONFIRMED") {
    throw new ApiError(
      409,
      "Cuộc họp đã chốt lịch, không thể thay đổi bình chọn.",
      "MEETING_ALREADY_CONFIRMED",
    );
  }

  const validSlotIds = new Set(detail.timeSlots.map((slot) => slot.id));
  const uniqueIds = new Set(selectedSlotIds);
  for (const slotId of uniqueIds) {
    if (!validSlotIds.has(slotId)) {
      throw new ApiError(
        400,
        "Khung giờ được chọn không thuộc cuộc họp này.",
        "INVALID_SLOT_SELECTION",
      );
    }
  }

  const orderedIds = detail.timeSlots
    .filter((slot) => uniqueIds.has(slot.id))
    .map((slot) => slot.id);

  if (orderedIds.length === 0) {
    votesByUserId.delete(CURRENT_USER_ID);
  } else {
    votesByUserId.set(CURRENT_USER_ID, orderedIds);
  }

  return { meetingId: detail.id, selectedSlotIds: orderedIds };
}

/** Lấy nhanh số người đã bình chọn và trạng thái của tôi để đồng bộ danh sách cuộc họp. */
export function getMockVoteOverview(
  groupId: number,
  meetingId: number,
): { totalVoted: number; hasMyVote: boolean } | null {
  const entry = meetingStore.get(storeKey(groupId, meetingId));
  if (!entry) return null;

  const myVotes = entry.votesByUserId.get(CURRENT_USER_ID) ?? [];
  const totalVoted = entry.detail.participants.filter(
    (p) => (entry.votesByUserId.get(p.id) ?? []).length > 0,
  ).length;
  return { totalVoted, hasMyVote: myVotes.length > 0 };
}

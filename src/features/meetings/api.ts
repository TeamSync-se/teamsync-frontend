import { apiFetch } from "@/lib/api-client";
import type { Page } from "@/lib/api-types";
import type {
  ConfirmMeetingInput,
  CreateMeetingInput,
  CurrentUserSummary,
  GetGroupMeetingsParams,
  GroupDetailSummary,
  GroupMemberApiItem,
  MeetingDetail,
  MeetingMemberOption,
  MeetingSummary,
  MeetingViewerContext,
  MeetingVotesSummary,
  SubmitVotesInput,
  SubmitVotesResult,
} from "@/features/meetings/types";

/** Lấy danh sách cuộc họp của nhóm có phân trang và lọc theo trạng thái. */
export async function getGroupMeetings(
  groupId: number,
  params: GetGroupMeetingsParams = {},
): Promise<Page<MeetingSummary>> {
  return apiFetch<Page<MeetingSummary>>(`/api/groups/${groupId}/meetings`, {
    query: {
      status: params.status,
      page: params.page,
      size: params.size,
    },
    signal: params.signal,
  });
}

/** Lấy danh sách thành viên hiện tại của nhóm để chọn người tham gia cuộc họp. */
export async function getMeetingMemberOptions(
  groupId: number,
  options: { signal?: AbortSignal } = {},
): Promise<MeetingMemberOption[]> {
  const [members, currentUser] = await Promise.all([
    apiFetch<GroupMemberApiItem[]>(`/api/groups/${groupId}/members`, {
      signal: options.signal,
    }),
    apiFetch<CurrentUserSummary>("/api/users/me", {
      signal: options.signal,
    }),
  ]);

  return members.map((member) => ({
    id: member.userId,
    fullName: member.fullName,
    role: member.role,
    isCurrentUser: member.userId === currentUser.id,
  }));
}

/** Tạo cuộc họp mới và các khung giờ đề xuất trong nhóm. */
export async function createMeeting(
  groupId: number,
  input: CreateMeetingInput,
): Promise<MeetingDetail> {
  return apiFetch<MeetingDetail>(`/api/groups/${groupId}/meetings`, {
    method: "POST",
    body: input,
  });
}

/** Lấy chi tiết một cuộc họp thuộc nhóm. */
export async function getMeetingDetail(
  groupId: number,
  meetingId: number,
  options: { signal?: AbortSignal } = {},
): Promise<MeetingDetail> {
  return apiFetch<MeetingDetail>(
    `/api/groups/${groupId}/meetings/${meetingId}`,
    {
      signal: options.signal,
    },
  );
}

/** Lấy tổng hợp bình chọn và các khung giờ người dùng hiện tại đã chọn. */
export async function getMeetingVotes(
  groupId: number,
  meetingId: number,
  options: { signal?: AbortSignal } = {},
): Promise<MeetingVotesSummary> {
  return apiFetch<MeetingVotesSummary>(
    `/api/groups/${groupId}/meetings/${meetingId}/votes`,
    {
      signal: options.signal,
    },
  );
}

/** Gửi, cập nhật hoặc hủy toàn bộ bình chọn khung giờ họp của người dùng hiện tại. */
export async function submitMeetingVotes(
  groupId: number,
  meetingId: number,
  input: SubmitVotesInput,
): Promise<SubmitVotesResult> {
  return apiFetch<SubmitVotesResult>(
    `/api/groups/${groupId}/meetings/${meetingId}/votes`,
    {
      method: "POST",
      body: {
        selectedSlotIds: input.selectedSlotIds,
      },
    },
  );
}

/** Lấy ngữ cảnh người dùng hiện tại và vai trò trong nhóm để kiểm tra quyền chốt lịch. */
export async function getMeetingViewerContext(
  groupId: number,
  options: { signal?: AbortSignal } = {},
): Promise<MeetingViewerContext> {
  const [currentUser, group] = await Promise.all([
    apiFetch<CurrentUserSummary>("/api/users/me", {
      signal: options.signal,
    }),
    apiFetch<GroupDetailSummary>(`/api/groups/${groupId}`, {
      signal: options.signal,
    }),
  ]);

  return {
    currentUserId: currentUser.id,
    myRole: group.myRole,
  };
}

/** Chốt lịch họp chính thức và cập nhật liên kết họp trực tuyến. */
export async function confirmMeeting(
  groupId: number,
  meetingId: number,
  input: ConfirmMeetingInput,
): Promise<MeetingDetail> {
  return apiFetch<MeetingDetail>(
    `/api/groups/${groupId}/meetings/${meetingId}/confirm`,
    {
      method: "POST",
      body: input,
    },
  );
}

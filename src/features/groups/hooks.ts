import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ApiError } from "@/lib/api-client";
import {
  acceptInvitation,
  createGroup,
  declineInvitation,
  getGroup,
  getGroupMembers,
  getMyGroups,
  getMyInvitations,
  inviteMember,
  removeMember,
  transferLeader,
  updateGroup,
} from "./api";
import type {
  Group,
  GroupMember,
  InviteMemberInput,
  ReceivedInvitation,
  UpdateGroupInput,
} from "./types";

const GROUPS_KEY = ["groups"] as const;
const INVITATIONS_KEY = ["invitations"] as const;

export function groupKey(groupId: string) {
  return ["groups", groupId] as const;
}

export function groupMembersKey(groupId: string) {
  return ["groups", groupId, "members"] as const;
}

function handleGroupMutationError(
  error: Error,
  queryClient: ReturnType<typeof useQueryClient>,
  groupId: string,
) {
  if (!(error instanceof ApiError)) return;
  // 404 có hai nghĩa, phân biệt bằng `detail` (groups.md mục 12).
  if (error.status === 404 && error.message === "Không tìm thấy thành viên") {
    queryClient.invalidateQueries({ queryKey: groupMembersKey(groupId) });
    queryClient.invalidateQueries({ queryKey: groupKey(groupId), exact: true });
  } else if (error.status === 404) {
    // Nhóm không còn tồn tại hoặc không còn trong nhóm: xoá dữ liệu cũ rồi tải lại.
    queryClient.resetQueries({ queryKey: groupKey(groupId), exact: true });
  } else if (error.status === 403) {
    // Mất quyền Trưởng nhóm: tải lại thông tin nhóm để cập nhật vai trò.
    queryClient.invalidateQueries({ queryKey: groupKey(groupId), exact: true });
  } else if (error.status === 409 && error.code === "CANNOT_REMOVE_LEADER") {
    // Vai trò đã thay đổi ở nơi khác: tải lại thành viên và nhóm để đồng bộ.
    queryClient.invalidateQueries({ queryKey: groupMembersKey(groupId) });
    queryClient.invalidateQueries({ queryKey: groupKey(groupId), exact: true });
  }
}

export function useMyGroups() {
  return useQuery({
    queryKey: GROUPS_KEY,
    queryFn: ({ signal }) => getMyGroups(signal),
  });
}

export function useGroup(groupId: string) {
  return useQuery({
    queryKey: groupKey(groupId),
    queryFn: ({ signal }) => getGroup(groupId, signal),
  });
}

export function useGroupMembers(groupId: string) {
  return useQuery({
    queryKey: groupMembersKey(groupId),
    queryFn: ({ signal }) => getGroupMembers(groupId, signal),
  });
}

export function useCreateGroup() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createGroup,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: GROUPS_KEY }),
  });
}

export function useUpdateGroup(groupId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: UpdateGroupInput) => updateGroup(groupId, input),
    onSuccess: (group) => {
      queryClient.setQueryData(groupKey(groupId), group);
      queryClient.invalidateQueries({ queryKey: GROUPS_KEY, exact: true });
    },
    onError: (error) => handleGroupMutationError(error, queryClient, groupId),
  });
}

export function useTransferLeader(groupId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (userId: number) => transferLeader(groupId, userId),
    onSuccess: (members) => {
      queryClient.setQueryData(groupMembersKey(groupId), members);
      queryClient.invalidateQueries({
        queryKey: groupKey(groupId),
        exact: true,
      });
      queryClient.invalidateQueries({ queryKey: GROUPS_KEY, exact: true });
    },
    onError: (error) => handleGroupMutationError(error, queryClient, groupId),
  });
}

export function useInviteMember(groupId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: InviteMemberInput) => inviteMember(groupId, input),
    onError: (error) => handleGroupMutationError(error, queryClient, groupId),
  });
}

export function useRemoveMember(groupId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (userId: number) => removeMember(groupId, userId),
    onSuccess: (_data, userId) => {
      queryClient.setQueryData<GroupMember[]>(
        groupMembersKey(groupId),
        (old) => old?.filter((member) => member.userId !== userId),
      );
      queryClient.setQueryData<Group>(groupKey(groupId), (old) =>
        old
          ? { ...old, memberCount: Math.max(0, old.memberCount - 1) }
          : old,
      );
      const numericGroupId = Number(groupId);
      queryClient.setQueryData<Group[]>(GROUPS_KEY, (old) =>
        old?.map((item) =>
          item.id === numericGroupId
            ? { ...item, memberCount: Math.max(0, item.memberCount - 1) }
            : item,
        ),
      );
      void queryClient.invalidateQueries({ queryKey: groupMembersKey(groupId) });
      void queryClient.invalidateQueries({
        queryKey: groupKey(groupId),
        exact: true,
      });
      void queryClient.invalidateQueries({ queryKey: GROUPS_KEY, exact: true });
    },
    onError: (error) => handleGroupMutationError(error, queryClient, groupId),
  });
}

export function useMyInvitations() {
  return useQuery({
    queryKey: INVITATIONS_KEY,
    queryFn: ({ signal }) => getMyInvitations(signal),
  });
}

function invalidateInvitationsOnStaleError(
  error: Error,
  queryClient: ReturnType<typeof useQueryClient>,
) {
  if (
    error instanceof ApiError &&
    (error.status === 404 || error.status === 409)
  ) {
    queryClient.invalidateQueries({ queryKey: INVITATIONS_KEY });
  }
}

export function useAcceptInvitation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (invitationId: number) => acceptInvitation(invitationId),
    onSuccess: (group) => {
      queryClient.setQueryData(groupKey(String(group.id)), group);
      queryClient.invalidateQueries({ queryKey: GROUPS_KEY, exact: true });
      queryClient.invalidateQueries({ queryKey: INVITATIONS_KEY });
    },
    onError: (error) => invalidateInvitationsOnStaleError(error, queryClient),
  });
}

export function useDeclineInvitation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (invitationId: number) => declineInvitation(invitationId),
    onSuccess: (_data, invitationId) => {
      queryClient.setQueryData<ReceivedInvitation[]>(
        INVITATIONS_KEY,
        (old) => old?.filter((item) => item.id !== invitationId),
      );
      queryClient.invalidateQueries({ queryKey: INVITATIONS_KEY });
    },
    onError: (error) => invalidateInvitationsOnStaleError(error, queryClient),
  });
}

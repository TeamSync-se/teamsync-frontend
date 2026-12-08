import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ApiError } from "@/lib/api-client";
import {
  createGroup,
  getGroup,
  getGroupMembers,
  getMyGroups,
  transferLeader,
  updateGroup,
} from "./api";
import type { UpdateGroupInput } from "./types";

const GROUPS_KEY = ["groups"] as const;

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
  } else if (error.status === 404) {
    // Nhóm không còn tồn tại hoặc không còn trong nhóm: xoá dữ liệu cũ rồi tải lại.
    queryClient.resetQueries({ queryKey: groupKey(groupId), exact: true });
  } else if (error.status === 403) {
    // Mất quyền Trưởng nhóm: tải lại thông tin nhóm để cập nhật vai trò.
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

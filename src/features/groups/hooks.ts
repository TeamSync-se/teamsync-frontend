import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createGroup, getGroup, getMyGroups } from "./api";

const GROUPS_KEY = ["groups"] as const;

export function useMyGroups() {
  return useQuery({
    queryKey: GROUPS_KEY,
    queryFn: ({ signal }) => getMyGroups(signal),
  });
}

export function useGroup(groupId: string) {
  return useQuery({
    queryKey: [...GROUPS_KEY, groupId],
    queryFn: ({ signal }) => getGroup(groupId, signal),
  });
}

export function useCreateGroup() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createGroup,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: GROUPS_KEY }),
  });
}

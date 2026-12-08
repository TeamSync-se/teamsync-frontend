import { apiFetch } from "@/lib/api-client";
import type {
  CreateGroupInput,
  Group,
  GroupMember,
  UpdateGroupInput,
} from "./types";

export function getMyGroups(signal?: AbortSignal): Promise<Group[]> {
  return apiFetch<Group[]>("/api/groups", { signal });
}

export function getGroup(groupId: string, signal?: AbortSignal): Promise<Group> {
  return apiFetch<Group>(`/api/groups/${encodeURIComponent(groupId)}`, {
    signal,
  });
}

export function createGroup(input: CreateGroupInput): Promise<Group> {
  return apiFetch<Group>("/api/groups", { method: "POST", body: input });
}

export function getGroupMembers(
  groupId: string,
  signal?: AbortSignal,
): Promise<GroupMember[]> {
  return apiFetch<GroupMember[]>(
    `/api/groups/${encodeURIComponent(groupId)}/members`,
    { signal },
  );
}

export function updateGroup(
  groupId: string,
  input: UpdateGroupInput,
): Promise<Group> {
  return apiFetch<Group>(`/api/groups/${encodeURIComponent(groupId)}`, {
    method: "PATCH",
    body: input,
  });
}

export function transferLeader(
  groupId: string,
  userId: number,
): Promise<GroupMember[]> {
  return apiFetch<GroupMember[]>(
    `/api/groups/${encodeURIComponent(groupId)}/members/${encodeURIComponent(userId)}`,
    {
      method: "PATCH",
      body: { role: "LEADER" },
    },
  );
}

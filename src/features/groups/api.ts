import { apiFetch } from "@/lib/api-client";
import type {
  CreateGroupInput,
  Group,
  GroupMember,
  InviteMemberInput,
  ReceivedInvitation,
  SentInvitation,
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

export function removeMember(groupId: string, userId: number): Promise<void> {
  return apiFetch<void>(
    `/api/groups/${encodeURIComponent(groupId)}/members/${encodeURIComponent(userId)}`,
    { method: "DELETE" },
  );
}

export function inviteMember(
  groupId: string,
  input: InviteMemberInput,
): Promise<SentInvitation> {
  return apiFetch<SentInvitation>(
    `/api/groups/${encodeURIComponent(groupId)}/invitations`,
    {
      method: "POST",
      body: input,
    },
  );
}

export function getMyInvitations(
  signal?: AbortSignal,
): Promise<ReceivedInvitation[]> {
  return apiFetch<ReceivedInvitation[]>("/api/invitations", { signal });
}

export function acceptInvitation(invitationId: number): Promise<Group> {
  return apiFetch<Group>(
    `/api/invitations/${encodeURIComponent(invitationId)}/accept`,
    { method: "POST" },
  );
}

export function declineInvitation(invitationId: number): Promise<void> {
  return apiFetch<void>(
    `/api/invitations/${encodeURIComponent(invitationId)}/decline`,
    { method: "POST" },
  );
}

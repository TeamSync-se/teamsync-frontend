import { apiFetch } from "@/lib/api-client";
import type { CreateGroupInput, Group } from "./types";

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
